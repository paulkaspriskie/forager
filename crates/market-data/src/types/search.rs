//! Search results returned by FMP's symbol and name search endpoints.

use serde::{Deserialize, Serialize};

/// A matching stock or other listed security.
#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SearchResult {
    /// Ticker symbol, e.g. `AAPL`.
    pub symbol: String,

    /// Company or security name.
    pub name: String,

    /// Trading currency, e.g. `USD`.
    pub currency: Option<String>,

    /// Full exchange name.
    pub exchange_full_name: Option<String>,

    /// Exchange abbreviation, e.g. `NASDAQ`.
    pub exchange: Option<String>,
}
