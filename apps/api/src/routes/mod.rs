use crate::state::AppState;
use axum::Router;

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
