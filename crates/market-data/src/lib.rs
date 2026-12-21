mod client;
pub mod types;

pub use client::{MarketDataClient, MarketDataError};
pub use types::{HistoricalPrice, IncomeStatement, Quote, Ratios, SearchResult};
