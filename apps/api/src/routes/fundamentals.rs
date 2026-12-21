//! HTTP routes for fundamentals data.
//!
//! Exposes company financial ratios under `/api/fundamentals`. The handler
//! is deliberately thin: it validates the ticker, applies defaults for
//! optional query parameters, and delegates to
//! [`FundamentalsService`](crate::services::fundamentals::FundamentalsService).
//! Caching and upstream calls happen there, not here.

use crate::{error::AppError, state::AppState, symbol::Symbol};
use axum::{
    extract::{Path, State},
    routing::get,
    Json, Router,
};
use market_data::{IncomeStatement, Ratios};
use std::sync::Arc;

/// Builds the router for fundamentals routes.
///
/// Paths here are relative: the parent router nests this under `/api`, so
/// the full path of the route below is
/// `/api/fundamentals/:symbol/ratios`.
///
/// | Method | Path                                | Handler      |
/// |--------|-------------------------------------|--------------|
/// | `GET`  | `/fundamentals/:symbol/ratios`      | [`get_ratios`] |
pub fn router() -> Router<AppState> {
    Router::new()
        .route("/fundamentals/:symbol/ratios", get(get_ratios))
        .route(
            "/fundamentals/:symbol/income-statement",
            get(get_income_statement),
        )
        .route(
            "/fundamentals/:symbol/income-statement/annual",
            get(get_annual_income_statement),
        )
}

/// `GET /api/fundamentals/:symbol/ratios`
///
/// Returns financial ratios for a company as a JSON array, newest period
/// first. Each element covers one reporting period and includes
/// profitability, liquidity, valuation, leverage, and per-share metrics.
///
/// # Path parameters
///
/// - `symbol`: ticker such as `AAPL`. Case-insensitive; normalized to
///   uppercase and validated before use.
///
/// # Query parameters
///
/// - `period`: `annual` (default) or `quarter`.
/// - `limit`: number of periods, default `5`, clamped to `1..=20`.
///
/// # Example
///
/// ```text
/// GET /api/fundamentals/aapl/ratios?period=annual&limit=3
/// ```
///
/// # Responses
///
/// | Status | When                                                      |
/// |--------|-----------------------------------------------------------|
/// | `200`  | Ratios found                                              |
/// | `400`  | Invalid symbol, or malformed query string (see below)     |
/// | `402`  | Requested data isn't included in the current FMP plan     |
/// | `404`  | FMP has no ratios for the symbol                          |
/// | `502`  | Upstream failure (network error, bad response)            |
///
/// Errors from [`AppError`] are returned as `{"error": "<message>"}`.
///
/// # Caveats
///
/// - **Query-string rejections aren't JSON.** An unknown `period` (e.g.
///   `?period=monthly`) or a non-numeric `limit` is rejected by axum's
///   `Query` extractor before this handler runs, so that `400` carries
///   axum's plain-text message rather than the `{"error": ...}` shape.
/// - **`period=quarter` may return `402`** on FMP plans that don't include
///   quarterly data. The frontend should treat this as "feature locked"
///   rather than an outage.
async fn get_ratios(
    State(s): State<AppState>,
    Path(raw): Path<String>,
) -> Result<Json<Arc<Vec<Ratios>>>, AppError> {
    let symbol = Symbol::parse(&raw).ok_or(AppError::BadSymbol)?;

    let data = s.fundamentals.ratios(&symbol).await?;

    Ok(Json(data))
}

/// `GET /api/fundamentals/:symbol/income-statement`
///
/// Returns the company's most recent quarterly income statement.
async fn get_income_statement(
    State(s): State<AppState>,
    Path(raw): Path<String>,
) -> Result<Json<Arc<Vec<IncomeStatement>>>, AppError> {
    let symbol = Symbol::parse(&raw).ok_or(AppError::BadSymbol)?;

    let data = s.fundamentals.income_statement(&symbol).await?;

    Ok(Json(data))
}

async fn get_annual_income_statement(
    State(s): State<AppState>,
    Path(raw): Path<String>,
) -> Result<Json<Arc<Vec<IncomeStatement>>>, AppError> {
    let symbol = Symbol::parse(&raw).ok_or(AppError::BadSymbol)?;

    let data = s.fundamentals.annual_income_statement(&symbol).await?;

    Ok(Json(data))
}
