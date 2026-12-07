use serde::{Deserialize, Serialize};

/// Quarterly income statement returned by FMP.
#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct IncomeStatement {
    pub date: String,
    pub symbol: String,
    pub period: Option<String>,
    pub fiscal_year: Option<String>,

    pub revenue: Option<f64>,
    pub cost_of_revenue: Option<f64>,
    pub gross_profit: Option<f64>,
    pub operating_expenses: Option<f64>,
    pub operating_income: Option<f64>,
    pub ebitda: Option<f64>,
    pub income_before_tax: Option<f64>,
    pub income_tax_expense: Option<f64>,
    pub net_income: Option<f64>,

    pub eps: Option<f64>,
    pub eps_diluted: Option<f64>,
    pub weighted_average_shares: Option<f64>,
    pub weighted_average_shares_diluted: Option<f64>,
}
