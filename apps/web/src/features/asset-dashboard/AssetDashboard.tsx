
import { useParams } from "react-router";
import { PercentBar } from '@moxie-design/react';
import AssetChart from "./AssetChart.js";
import BarChart from "./BarChart.js";
import Loader from "./Loader.js";
import useAssetDetails from "../../hooks/useAssetDetails.js";
import {
  formatAbbreviateYear,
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
      {loading ? (
        <div className="forager-loader">
          <Loader size={70} />
        </div>
      ) : error ? (
        <p>Error: {error}</p>
      ) : (
        <>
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
              <section>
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
              </section>
            )}
            {ratios.length > 0 && (
              <section>
                <h3>Ratios</h3>
                <ul>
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
              </section>
            )}
            {incomeStatement.length > 0 && (
              <section>
                <h3>Income Statment ({incomeStatement[0]?.period} {incomeStatement[0]?.fiscalYear})</h3>
                <ul>
                  <li>Revenue: {formatCompactNumber(incomeStatement[0]?.revenue)}</li>
                  <li>Net Income: {formatCompactNumber(incomeStatement[0]?.netIncome)}</li>
                  <li>Gross Profit: {formatCompactNumber(incomeStatement[0]?.grossProfit)}</li>
                  <li>Operating Expenses: {formatCompactNumber(incomeStatement[0]?.operatingExpenses)}</li>
                  <li>EBITDA: {formatCompactNumber(incomeStatement[0]?.ebitda)}</li>
                  <li>EPS: {formatCompactNumber(incomeStatement[0]?.eps ?? null)}</li>
                </ul>
                <BarChart
                  labels={[`${incomeStatement[0]?.period} ${formatAbbreviateYear(incomeStatement[0]?.fiscalYear ?? 0)}`]}
                  datasets={[
                    {
                      label: "Revenue",
                      color: "#2196F3",
                      values: [ incomeStatement[0]?.revenue ?? 0 ],
                    },
                    {
                      label: "Net Income",
                      color: "#4CAF50",
                      values: [incomeStatement[0]?.netIncome ?? 0],
                    },
                    {
                      label: "Gross Profit",
                      color: "#FF9800",
                      values: [incomeStatement[0]?.grossProfit ?? 0],
                    },
                  ]}
                />
              </section>
            )}
          </div>
        </>
      )}
    </main>
  );
}
