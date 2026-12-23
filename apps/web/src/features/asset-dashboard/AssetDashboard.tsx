
import { useParams } from "react-router";
import { Loader, PercentBar, PercentBarSegment } from "@moxie-design/react";
import AssetChart from "./AssetChart.js";
import IncomeStatementSection from "./IncomeStatementSection.js";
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
      {loading ? (
        <Loader size={70} centered={true} />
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
                    ${formatNumTwoDecimals(quote.price)}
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
            <div className="forager-asset-dashboard__details-content">
              {quote && averageVolume20Day !== null && (
                <section className="forager-asset-dashboard__volume">
                  <h3>Volume</h3>
                  <PercentBar showLabels>
                    <PercentBarSegment
                      label={`Volume: ${formatCompactNumber(quote.volume)}`}
                      value={quote.volume}
                      color="#0091EA"
                    />
                    <PercentBarSegment
                      label={`Avg. Volume (20D): ${formatCompactNumber(averageVolume20Day)}`}
                      value={averageVolume20Day}
                      color="#80D8FF"
                    />
                  </PercentBar>
                </section>
              )}
              {ratios.length > 0 && (
                <section className="forager-asset-dashboard__ratios">
                  <h3>Ratios</h3>
                  <ul>
                    <li>
                      P/E Ratio (TTM){" "}
                      <span>{formatNumTwoDecimals(ratios[0].priceToEarningsRatioTTM)}</span>
                    </li>
                    <li>
                      P/B Ratio (TTM){" "}
                      <span>{formatNumTwoDecimals(ratios[0].priceToBookRatioTTM)}</span>
                    </li>
                    <li>
                      D/E Ratio (TTM){" "}
                      <span>{formatNumTwoDecimals(ratios[0].debtToEquityRatioTTM)}</span>
                    </li>
                    <li>
                      FCF Per Share{" "}
                      <span>{formatNumTwoDecimals(ratios[0].freeCashFlowPerShareTTM)}</span>
                    </li>
                  </ul>
                </section>
              )}
              {symbol && incomeStatement.length > 0 && (
                <IncomeStatementSection
                  key={symbol}
                  symbol={symbol}
                  quarterly={incomeStatement}
                />
              )}
            </div>
          </div>
        </>
      )}
    </main>
  );
}
