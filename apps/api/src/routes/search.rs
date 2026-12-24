//! HTTP routes for ticker and company name search.

use axum::{
    extract::{Query, State},
    routing::get,
    Json, Router,
};
use market_data::SearchResult;
use serde::Deserialize;

use crate::{error::AppError, state::AppState};

#[derive(Debug, Deserialize)]
pub struct SearchQuery {
    query: String,
    limit: Option<u32>,
}

/// Builds the search router.
pub fn router() -> Router<AppState> {
    Router::new().route("/search", get(search))
}

/// `GET /api/search?query=apple&limit=10`
///
/// Matches `query` against both tickers and company names, best match first.
/// `limit` defaults to 10 and is clamped to `1..=10`.
async fn search(
    State(s): State<AppState>,
    Query(params): Query<SearchQuery>,
) -> Result<Json<Vec<SearchResult>>, AppError> {
    let query = params.query.trim();

    if query.is_empty() || query.len() > 64 {
        return Err(AppError::BadQuery);
    }

    let limit = params.limit.unwrap_or(10).clamp(1, 10);

    Ok(Json(s.search.search(query, limit).await?))
}
