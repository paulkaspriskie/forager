//! Market service: real-time stock quotes and historical prices.
//!
//! Wraps the FMP client with short-lived caches. Quotes change constantly,
//! while historical prices can be cached for longer.

use crate::{error::AppError, symbol::Symbol};
use market_data::{MarketDataClient, MarketDataError, HistoricalPrice, Quote};
use moka::future::Cache;
use serde::Serialize;
use std::{sync::Arc, time::Duration};

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct HistoricalData {
    pub candles: Vec<HistoricalPrice>,
    pub average_volume_20_day: Option<f64>,
}

/// Fetches and caches market data from FMP.
pub struct MarketService {
    client: MarketDataClient,
    quotes: Cache<Symbol, Quote>,
    history: Cache<(Symbol, Option<String>, Option<String>), Vec<HistoricalPrice>>,
}

impl MarketService {
    /// Creates a new service backed by the given FMP client.
    pub fn new(client: MarketDataClient) -> Self {
        Self {
            client,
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
        let client = self.client.clone();
        let sym = symbol.clone();

        self.quotes
            .try_get_with(symbol.clone(), async move { client.quote(sym.as_str()).await })
            .await
            .map_err(|e: Arc<MarketDataError>| e.into())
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
        let client = self.client.clone();
        let sym = symbol.clone();

        let from = from.map(str::to_owned);
        let to = to.map(str::to_owned);

        let key = (symbol.clone(), from.clone(), to.clone());

        self.history
            .try_get_with(key, async move {
                client.historical_prices(sym.as_str(), from.as_deref(), to.as_deref())
                    .await
            })
            .await
            .map_err(|e: Arc<MarketDataError>| e.into())
    }

    /// Returns daily historical prices and the 20-day average daily volume.
    pub async fn historical_data(
        &self,
        symbol: &Symbol,
        from: Option<&str>,
        to: Option<&str>,
    ) -> Result<HistoricalData, AppError> {
        let candles = self.historical_prices(symbol, from, to).await?;

        // Sort newest first so selecting the first 20 gives the latest 20 days.
        let mut recent: Vec<&HistoricalPrice> = candles.iter().collect();
        recent.sort_unstable_by(|a, b| b.date.cmp(&a.date));

        let average_volume_20_day = if recent.len() >= 20 {
            let total_volume: f64 = recent
                .iter()
                .take(20)
                .map(|candle| candle.volume as f64)
                .sum();

            Some(total_volume / 20.0)
        } else {
            None
        };

        Ok(HistoricalData {
            candles,
            average_volume_20_day,
        })
    }
}
