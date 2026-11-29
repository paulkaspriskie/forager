use axum::Router;
use crate::state::AppState;

mod fundamentals;
mod health;
mod market;
mod search;

pub fn api() -> Router<AppState> {
    Router::new().nest(
        "/api",
        Router::new()
            .merge(health::router())
            .merge(market::router())
            .merge(fundamentals::router())
            .merge(search::router()),
    )
}