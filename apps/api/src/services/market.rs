//! Market service: real-time stock quotes and historical prices.
//!
//! Wraps the FMP client with short-lived caches. Quotes change constantly,
//! while historical prices can be cached for longer.

use crate::{error::AppError, symbol::Symbol};
use fmp_client::{FmpClient, FmpError, HistoricalPrice, Quote};
use moka::future::Cache;
use std::{sync::Arc, time::Duration};

/// Fetches and caches market data from FMP.
pub struct MarketService {
    fmp: FmpClient,
    quotes: Cache<Symbol, Quote>,
    history: Cache<(Symbol, Option<String>, Option<String>), Vec<HistoricalPrice>>,
}

impl MarketService {
    /// Creates a new service backed by the given FMP client.
    pub fn new(fmp: FmpClient) -> Self {
        Self {
            fmp,
            quotes: Cache::builder()
                .max_capacity(5_000)
                .time_to_live(Duration::from_secs(10))
                .build(),
            history: Cache::builder()
                .max_capacity(5_000)
                .time_to_live(Duration::from_secs(300))
                .build(),
        }
    }

    /// Returns the latest quote for `symbol`.
    pub async fn quote(&self, symbol: &Symbol) -> Result<Quote, AppError> {
        let fmp = self.fmp.clone();
        let sym = symbol.clone();

        self.quotes
            .try_get_with(symbol.clone(), async move { fmp.quote(sym.as_str()).await })
            .await
            .map_err(|e: Arc<FmpError>| e.into())
    }

    /// Returns daily historical prices for `symbol`.
    ///
    /// Results are cached for 5 minutes. Cache entries are separated by
    /// symbol and date range.
    pub async fn historical_prices(
        &self,
        symbol: &Symbol,
        from: Option<&str>,
        to: Option<&str>,
    ) -> Result<Vec<HistoricalPrice>, AppError> {
        let fmp = self.fmp.clone();
        let sym = symbol.clone();

        let from = from.map(str::to_owned);
        let to = to.map(str::to_owned);

        let key = (symbol.clone(), from.clone(), to.clone());

        self.history
            .try_get_with(key, async move {
                fmp.historical_prices(sym.as_str(), from.as_deref(), to.as_deref())
                    .await
            })
            .await
            .map_err(|e: Arc<FmpError>| e.into())
    }
}
