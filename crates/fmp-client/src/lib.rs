mod client;
pub mod types;

pub use client::{FmpClient, FmpError};
pub use types::{HistoricalPrice, Quote, Ratios, SearchResult};
