//! Fundamentals service: company financial ratios.
//!
//! Wraps the FMP client with a cache. Fundamentals only change when a
//! company files a report, so entries live for hours rather than seconds,
//! which keeps upstream calls (and FMP quota use) to a minimum.

use crate::{error::AppError, symbol::Symbol};
use market_data::{MarketDataClient, MarketDataError, IncomeStatement, Ratios};
use moka::future::Cache;
use std::{sync::Arc, time::Duration};

/// Cache key for ratios lookups.
///
/// TTM ratios are retrieved per symbol, so the symbol alone uniquely
/// identifies a cached response.
type RatiosKey = Symbol;

/// Fetches and caches fundamentals data from FMP.
///
/// Holds a cheap-to-clone [`MarketDataClient`] and an in-memory cache. It is
/// intended to be created once at startup and shared across requests behind
/// an [`Arc`].
///
/// # Caching behavior
///
/// - **TTL:** 6 hours, counted from insertion.
/// - **Capacity:** 2,000 entries, after which moka evicts the least
///   valuable ones.
/// - **Request coalescing:** concurrent requests for the same key trigger a
///   single upstream call; the others wait for its result.
/// - **Errors are not cached.** A transient failure is retried on the next
///   request, which also means repeated requests for unavailable data each
///   cost an upstream call.
pub struct FundamentalsService {
    client: MarketDataClient,
    ratios: Cache<RatiosKey, Arc<Vec<Ratios>>>,
    income_statements: Cache<Symbol, Arc<Vec<IncomeStatement>>>,
    annual_income_statements: Cache<Symbol, Arc<Vec<IncomeStatement>>>,
}

impl FundamentalsService {
    /// Creates a new service backed by the given FMP client.
    ///
    /// The cache starts empty.
    pub fn new(client: MarketDataClient) -> Self {
        Self {
            client,
            ratios: Cache::builder()
                .max_capacity(2_000)
                .time_to_live(Duration::from_secs(6 * 60 * 60))
                .build(),
            income_statements: Cache::builder()
                .max_capacity(2_000)
                .time_to_live(Duration::from_secs(6 * 60 * 60))
                .build(),
            annual_income_statements: Cache::builder()
                .max_capacity(2_000)
                .time_to_live(Duration::from_secs(6 * 60 * 60))
                .build(),
        }
    }

    /// Returns trailing-twelve-month financial ratios for `symbol`.
    ///
    /// The result is wrapped in an [`Arc`] so cache hits hand out a shared
    /// pointer instead of copying every ratio field.
    ///
    /// # Errors
    ///
    /// - [`AppError::NotFound`] if FMP has no ratios for the symbol.
    /// - [`AppError::PlanRestricted`] if the current FMP plan doesn't allow
    ///   access to the requested data.
    /// - [`AppError::Upstream`] for any other failure (network error,
    ///   unexpected status, or unparseable response).
    pub async fn ratios(&self, symbol: &Symbol) -> Result<Arc<Vec<Ratios>>, AppError> {
        let key = symbol.clone();
        let client = self.client.clone();
        let sym = symbol.clone();

        self.ratios
            .try_get_with(
                key,
                async move { client.ratios(sym.as_str()).await.map(Arc::new) },
            )
            .await
            .map_err(|e: Arc<MarketDataError>| e.into())
    }

    /// Returns the latest quarterly income statement for `symbol`.
    ///
    /// The result is wrapped in an [`Arc`] so cache hits hand out a shared
    /// pointer instead of copying every field.
    pub async fn income_statement(
        &self,
        symbol: &Symbol,
    ) -> Result<Arc<Vec<IncomeStatement>>, AppError> {
        let key = symbol.clone();
        let client = self.client.clone();
        let sym = symbol.clone();

        self.income_statements
            .try_get_with(key, async move {
                client.income_statement(sym.as_str()).await.map(Arc::new)
            })
            .await
            .map_err(|e: Arc<MarketDataError>| e.into())
    }

    /// Returns the latest five annual income statements for `symbol`.
    ///
    /// The result is wrapped in an [`Arc`] so cache hits hand out a shared
    /// pointer instead of copying every field.
    pub async fn annual_income_statement(
        &self,
        symbol: &Symbol,
    ) -> Result<Arc<Vec<IncomeStatement>>, AppError> {
        let key = symbol.clone();
        let client = self.client.clone();
        let sym = symbol.clone();

        self.annual_income_statements
            .try_get_with(key, async move {
                client.annual_income_statement(sym.as_str())
                    .await
                    .map(Arc::new)
            })
            .await
            .map_err(|e: Arc<MarketDataError>| e.into())
    }
}
