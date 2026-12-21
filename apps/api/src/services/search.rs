//! Search service: ticker and company matches.
//!
//! Wraps the FMP symbol search endpoint with a short-lived cache.

use std::{sync::Arc, time::Duration};

use market_data::{MarketDataClient, SearchResult};
use moka::future::Cache;

use crate::error::AppError;

/// Cache key for symbol searches: `(query, limit)`.
type SearchKey = (String, u32);

/// Fetches and caches symbol search results from FMP.
pub struct SearchService {
    client: MarketDataClient,
    results: Cache<SearchKey, Arc<Vec<SearchResult>>>,
}

impl SearchService {
    /// Creates a new service backed by the given FMP client.
    pub fn new(client: MarketDataClient) -> Self {
        Self {
            client,
            results: Cache::builder()
                .max_capacity(1_000)
                .time_to_live(Duration::from_secs(15 * 60))
                .build(),
        }
    }

    /// Searches for symbols matching `query`.
    ///
    /// Results are cached for 15 minutes. Empty result sets are valid
    /// search results and are cached too.
    pub async fn search(
        &self,
        query: &str,
        limit: u32,
    ) -> Result<Arc<Vec<SearchResult>>, AppError> {
        let query = query.trim().to_string();
        let limit = limit.clamp(1, 10);
        let key = (query.clone(), limit);
        let client = self.client.clone();

        self.results
            .try_get_with(key, async move {
                client.search_symbols(&query, limit).await.map(Arc::new)
            })
            .await
            .map_err(|e| {
                tracing::error!("FMP symbol search failed: {e}");
                AppError::Upstream
            })
    }
}
