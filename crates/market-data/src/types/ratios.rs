use serde::{Deserialize, Serialize};

/// Trailing-twelve-month financial ratios returned by FMP.
#[derive(Debug, Clone, Deserialize, Serialize)]
pub struct Ratios {
    pub symbol: String,

    // Profitability (fractions)
    #[serde(rename = "grossProfitMarginTTM")]
    pub gross_profit_margin_ttm: Option<f64>,

    #[serde(rename = "operatingProfitMarginTTM")]
    pub operating_profit_margin_ttm: Option<f64>,

    #[serde(rename = "netProfitMarginTTM")]
    pub net_profit_margin_ttm: Option<f64>,

    #[serde(rename = "ebitdaMarginTTM")]
    pub ebitda_margin_ttm: Option<f64>,

    // Liquidity (multiples)
    #[serde(rename = "currentRatioTTM")]
    pub current_ratio_ttm: Option<f64>,

    #[serde(rename = "quickRatioTTM")]
    pub quick_ratio_ttm: Option<f64>,

    #[serde(rename = "cashRatioTTM")]
    pub cash_ratio_ttm: Option<f64>,

    // Valuation (multiples)
    #[serde(rename = "priceToEarningsRatioTTM")]
    pub price_to_earnings_ratio_ttm: Option<f64>,

    #[serde(rename = "priceToBookRatioTTM")]
    pub price_to_book_ratio_ttm: Option<f64>,

    #[serde(rename = "priceToSalesRatioTTM")]
    pub price_to_sales_ratio_ttm: Option<f64>,

    #[serde(rename = "priceToFreeCashFlowRatioTTM")]
    pub price_to_free_cash_flow_ratio_ttm: Option<f64>,

    #[serde(rename = "enterpriseValueMultipleTTM")]
    pub enterprise_value_multiple_ttm: Option<f64>,

    // Leverage (multiples)
    #[serde(rename = "debtToEquityRatioTTM")]
    pub debt_to_equity_ratio_ttm: Option<f64>,

    #[serde(rename = "debtToAssetsRatioTTM")]
    pub debt_to_assets_ratio_ttm: Option<f64>,

    #[serde(rename = "interestCoverageRatioTTM")]
    pub interest_coverage_ratio_ttm: Option<f64>,

    // Dividends and per-share
    #[serde(rename = "dividendYieldTTM")]
    pub dividend_yield_ttm: Option<f64>,

    #[serde(rename = "dividendPayoutRatioTTM")]
    pub dividend_payout_ratio_ttm: Option<f64>,

    #[serde(rename = "revenuePerShareTTM")]
    pub revenue_per_share_ttm: Option<f64>,

    #[serde(rename = "netIncomePerShareTTM")]
    pub net_income_per_share_ttm: Option<f64>,

    #[serde(rename = "freeCashFlowPerShareTTM")]
    pub free_cash_flow_per_share_ttm: Option<f64>,
}
