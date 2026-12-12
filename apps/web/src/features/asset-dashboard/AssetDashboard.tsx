
import { useParams } from "react-router";
import AssetChart from "./AssetChart.js";
import PercentBar from "./PercentBar.js";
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
          <>
            <h3>Ratios</h3>
            <p>
              P/E Ratio (TTM):{" "}
              {formatNumTwoDecimals(ratios[0].priceToEarningsRatioTTM)}
            </p>
            <p>
              P/B Ratio (TTM):{" "}
              {formatNumTwoDecimals(ratios[0].priceToBookRatioTTM)}
            </p>
            <p>
              D/E Ratio (TTM):{" "}
              {formatNumTwoDecimals(ratios[0].debtToEquityRatioTTM)}
            </p>
            <p>
              FCF Per Share:{" "}
              {formatNumTwoDecimals(ratios[0].freeCashFlowPerShareTTM)}
            </p>
            <h3>Income Statment ({incomeStatement[0]?.period} {incomeStatement[0]?.fiscalYear})</h3>
            {incomeStatement && (
              <>
                <p>Revenue: {formatCompactNumber(incomeStatement[0]?.revenue)}</p>
                <p>Net Income: {formatCompactNumber(incomeStatement[0]?.netIncome ?? null)}</p>
                <p>Gross Profit: {formatCompactNumber(incomeStatement[0]?.grossProfit ?? null)}</p>
                <p>Operating Expenses: {formatCompactNumber(incomeStatement[0]?.operatingExpenses ?? null)}</p>
                <p>EBITDA: {formatCompactNumber(incomeStatement[0]?.ebitda ?? null)}</p>
                <p>EPS: {formatCompactNumber(incomeStatement[0]?.eps ?? null)}</p>
              </>
            )}
          </>
        )}
      </div>
    </main>
  );
}
