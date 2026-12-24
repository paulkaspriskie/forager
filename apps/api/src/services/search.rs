//! Search service: ticker and company name matches.
//!
//! FMP has separate endpoints for searching by ticker and by name. This
//! service queries both, then merges and ranks the results.

use std::{cmp::Reverse, collections::HashSet, sync::Arc, time::Duration};

use market_data::{MarketDataClient, MarketDataError, SearchResult};
use moka::future::Cache;

use crate::error::AppError;

/// Rows requested from each FMP endpoint.
///
/// Larger than any limit we return, because FMP often lists foreign listings
/// ahead of the primary one. Ranking can only promote rows it has received.
const UPSTREAM_LIMIT: u32 = 50;

/// Major US exchanges, ranked ahead of OTC, foreign, and crypto listings.
const MAJOR_US_EXCHANGES: [&str; 4] = ["NASDAQ", "NYSE", "AMEX", "CBOE"];

/// Results from one FMP endpoint, shared with the cache.
type Rows = Arc<Vec<SearchResult>>;

/// Results from one FMP endpoint, keyed by lowercased query.
type ResultCache = Cache<String, Rows>;

/// Fetches, caches, and ranks search results from FMP.
///
/// Each endpoint has its own cache, so if one call fails, the successful half
/// is kept and only the failed half is retried on the next request.
pub struct SearchService {
    client: MarketDataClient,
    by_symbol: ResultCache,
    by_name: ResultCache,
}

impl SearchService {
    /// Creates a new service backed by the given FMP client.
    pub fn new(client: MarketDataClient) -> Self {
        let cache = || {
            Cache::builder()
                .max_capacity(1_000)
                .time_to_live(Duration::from_secs(15 * 60))
                .build()
        };
        Self {
            client,
            by_symbol: cache(),
            by_name: cache(),
        }
    }

    /// Searches tickers and company names for `query`, best match first.
    ///
    /// Upstream results are cached for 15 minutes, including empty ones. An
    /// uncached query costs two FMP calls, made concurrently.
    ///
    /// # Errors
    ///
    /// Returns an error only if both lookups fail. If one fails, the failure
    /// is logged and the other's matches are returned.
    pub async fn search(&self, query: &str, limit: u32) -> Result<Vec<SearchResult>, AppError> {
        let query = query.trim().to_lowercase();
        let limit = limit.clamp(1, 10) as usize;

        let (by_symbol, by_name) = tokio::join!(
            self.by_symbol.try_get_with(query.clone(), async {
                self.client
                    .search_by_symbol(&query, UPSTREAM_LIMIT)
                    .await
                    .map(Arc::new)
            }),
            self.by_name.try_get_with(query.clone(), async {
                self.client
                    .search_by_name(&query, UPSTREAM_LIMIT)
                    .await
                    .map(Arc::new)
            }),
        );

        let (by_symbol, by_name) = either(by_symbol, by_name)?;
        Ok(merge(&query, &by_symbol, &by_name, limit))
    }
}

type Lookup = Result<Rows, Arc<MarketDataError>>;

/// Substitutes an empty list for a single failed lookup, or returns an error
/// if both failed.
fn either(by_symbol: Lookup, by_name: Lookup) -> Result<(Rows, Rows), AppError> {
    match (by_symbol, by_name) {
        (Ok(s), Ok(n)) => Ok((s, n)),
        (Ok(s), Err(e)) => {
            tracing::warn!(error = %e, "name search failed; returning ticker matches only");
            Ok((s, Arc::default()))
        }
        (Err(e), Ok(n)) => {
            tracing::warn!(error = %e, "ticker search failed; returning name matches only");
            Ok((Arc::default(), n))
        }
        (Err(e), Err(_)) => Err(e.into()),
    }
}

/// Combines both result lists, dropping duplicate tickers, and returns the
/// best `limit` matches.
fn merge(
    query: &str,
    by_symbol: &[SearchResult],
    by_name: &[SearchResult],
    limit: usize,
) -> Vec<SearchResult> {
    let mut seen = HashSet::new();
    let mut matches: Vec<&SearchResult> = by_symbol
        .iter()
        .chain(by_name)
        .filter(|r| seen.insert(r.symbol.as_str()))
        .collect();

    // The sort is stable, so ties keep FMP's order.
    matches.sort_by_cached_key(|r| {
        let major_us = r
            .exchange
            .as_deref()
            .is_some_and(|e| MAJOR_US_EXCHANGES.contains(&e));
        // Shorter tickers first puts common stock (`BAC`) ahead of its
        // preferred shares (`BAC-PQ`).
        (match_tier(query, r), Reverse(major_us), r.symbol.len())
    });

    matches.into_iter().take(limit).cloned().collect()
}

/// Scores how closely a result matches the lowercased `query`. Lower is better.
fn match_tier(query: &str, result: &SearchResult) -> u8 {
    let symbol = result.symbol.to_lowercase();
    let name = result.name.to_lowercase();

    if symbol == query {
        return 0;
    }
    match name.strip_prefix(query) {
        // `apple` matches "Apple Inc." as a whole word, but not "Appleseed".
        Some(rest) if !rest.starts_with(char::is_alphanumeric) => 1,
        Some(_) => 2,
        None if symbol.starts_with(query) => 2,
        None => 3,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn row(symbol: &str, name: &str, exchange: &str) -> SearchResult {
        SearchResult {
            symbol: symbol.into(),
            name: name.into(),
            currency: None,
            exchange_full_name: None,
            exchange: Some(exchange.into()),
        }
    }

    fn symbols(results: &[SearchResult]) -> Vec<&str> {
        results.iter().map(|r| r.symbol.as_str()).collect()
    }

    #[test]
    fn name_query_ranks_primary_listing_first() {
        let by_name = [
            row("APC.DE", "Apple Inc.", "XETRA"),
            row("APPLX", "Appleseed Fund", "NASDAQ"),
            row("PEGY", "Pineapple Energy Inc.", "NASDAQ"),
            row("AAPL", "Apple Inc.", "NASDAQ"),
        ];
        let got = merge("apple", &[], &by_name, 10);
        assert_eq!(symbols(&got), ["AAPL", "APC.DE", "APPLX", "PEGY"]);
    }

    #[test]
    fn common_stock_ranks_ahead_of_preferred_shares() {
        let by_name = [
            row("BML-PL", "Bank of America Corporation", "NYSE"),
            row("BAC", "Bank of America Corporation", "NYSE"),
        ];
        let got = merge("bank of america", &[], &by_name, 1);
        assert_eq!(symbols(&got), ["BAC"]);
    }

    #[test]
    fn exact_ticker_wins_and_duplicates_are_dropped() {
        let by_symbol = [
            row("FORD", "Forward Industries, Inc.", "NASDAQ"),
            row("F", "Ford Motor Company", "NYSE"),
        ];
        let by_name = [row("F", "Ford Motor Company", "NYSE")];
        let got = merge("ford", &by_symbol, &by_name, 10);
        assert_eq!(symbols(&got), ["FORD", "F"]);
    }

    #[test]
    fn one_failed_lookup_still_returns_the_other() {
        let hit = || Ok(Arc::new(vec![row("AAPL", "Apple Inc.", "NASDAQ")]));
        let fail = || Err(Arc::new(MarketDataError::Status(429)));

        assert_eq!(either(hit(), fail()).unwrap().0.len(), 1);
        assert_eq!(either(fail(), hit()).unwrap().1.len(), 1);
        assert!(matches!(either(fail(), fail()), Err(AppError::Upstream)));
    }
}
