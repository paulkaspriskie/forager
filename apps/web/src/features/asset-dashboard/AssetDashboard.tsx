
import { useParams } from "react-router";
import AssetChart from "./AssetChart.js";
import PercentBar from "./PercentBar.js";
import BarChart from ".//BarChart.js";
import useAssetDetails from "../../hooks/useAssetDetails.js";
import {
  formatNumTwoDecimals,
  formatCompactNumber,
  getNumberColorClass,
} from "../../utils/index.js";

export default function AssetDashboard() {
  const { symbol } = useParams<{ symbol: string }>();

  const {
    quote,
    ratios,
    history,
    averageVolume20Day,
    incomeStatement,
    loading,
    error,
  } = useAssetDetails(symbol);

  return (
    <main className="forager-app__main forager-asset-dashboard">

      {loading && <p>Loading...</p>}
      {error && <p>Error: {error}</p>}

      <div className="forager-asset-dashboard__overview">
        {quote && (
          <section className="forager-asset-dashboard__overview-quote">
            <img
              src={`https://financialmodelingprep.com/image-stock/${quote.symbol}.png`}
              alt={`${quote.symbol} logo`}
            />
            <div>
              <h2>{`${quote.name} (${quote.symbol})`}</h2>
              <h3>
                ${quote.price}
                <span className={getNumberColorClass(quote.change)}>
                  {formatNumTwoDecimals(quote.change)}
                </span>
                <span className={getNumberColorClass(quote.changePercentage)}>
                  {formatNumTwoDecimals(quote.changePercentage)}%
                </span>
              </h3>
            </div>
          </section>
        )}
        {history.length > 0 && <AssetChart data={history} />}
      </div>

      <div className="forager-asset-dashboard__details">
        {quote && averageVolume20Day !== null && (
          <>
            <h3>Volume</h3>
            <PercentBar
              segments={[
                {
                  label: `Volume: ${formatCompactNumber(quote.volume)}`,
                  value: quote.volume,
                  color: "#0091EA",
                },
                {
                  label: `Avg. Volume (20D): ${formatCompactNumber(averageVolume20Day)}`,
                  value: averageVolume20Day,
                  color: "#80D8FF",
                },
              ]}
              showLabels={true}
            />
          </>
        )}
        {ratios.length > 0 && (
          <ul>
            <li><h3>Ratios</h3></li>
            <li>
              P/E Ratio (TTM):{" "}
              {formatNumTwoDecimals(ratios[0].priceToEarningsRatioTTM)}
            </li>
            <li>
              P/B Ratio (TTM):{" "}
              {formatNumTwoDecimals(ratios[0].priceToBookRatioTTM)}
            </li>
            <li>
              D/E Ratio (TTM):{" "}
              {formatNumTwoDecimals(ratios[0].debtToEquityRatioTTM)}
            </li>
            <li>
              FCF Per Share:{" "}
              {formatNumTwoDecimals(ratios[0].freeCashFlowPerShareTTM)}
            </li>
          </ul>
        )}
        {incomeStatement.length > 0 && (
          <ul>
            <li><h3>Income Statment ({incomeStatement[0]?.period} {incomeStatement[0]?.fiscalYear})</h3></li>
            <li>Revenue: {formatCompactNumber(incomeStatement[0]?.revenue)}</li>
            <li>Net Income: {formatCompactNumber(incomeStatement[0]?.netIncome ?? null)}</li>
            <li>Gross Profit: {formatCompactNumber(incomeStatement[0]?.grossProfit ?? null)}</li>
            <li>Operating Expenses: {formatCompactNumber(incomeStatement[0]?.operatingExpenses ?? null)}</li>
            <li>EBITDA: {formatCompactNumber(incomeStatement[0]?.ebitda ?? null)}</li>
            <li>EPS: {formatCompactNumber(incomeStatement[0]?.eps ?? null)}</li>
          </ul>
        )}
      </div>
    </main>
  );
}
