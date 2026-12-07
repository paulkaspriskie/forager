
import { useParams } from "react-router";
import AssetChart from "./AssetChart.js";
import useAssetDetails from "./../../hooks/useAssetDetails.js";
import {
  formatNumTwoDecimals,
  formatCompactNumber,
  getNumberColorClass,
} from "../../utils/index.js";

export default function AssetDetails() {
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
    <main className="forager-app__main">
      {loading && <p>Loading...</p>}

      {error && <p>Error: {error}</p>}


      <div className="forager-app__asset-portal">
        {quote && (
          <section>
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

      {ratios.length > 0 && (
        <section>
          <h2>Key Stats</h2>
          {ratios.map((item, index) => (
            <div key={index}>
              {quote && (
                <p>Volume: {quote.volume.toLocaleString('en-US')}</p>
              )}
              {averageVolume20Day !== null && (
                <p>
                  Average Volume:{" "}
                  {averageVolume20Day.toLocaleString("en-US", {
                    maximumFractionDigits: 0,
                  })}
                </p>
              )}
              <p>
                P/E Ratio (TTM):{" "}
                {formatNumTwoDecimals(item.priceToEarningsRatioTTM)}
              </p>
              {incomeStatement && (
                <p>EBITDA: {formatCompactNumber(incomeStatement[0]?.ebitda ?? null)}</p>
              )}
              <p>
                D/E Ratio (TTM):{" "}
                {formatNumTwoDecimals(item.debtToEquityRatioTTM)}
              </p>
              <p>
                FCF Per Share:{" "}
                {formatNumTwoDecimals(item.freeCashFlowPerShareTTM)}
              </p>
            </div>
          ))}
        </section>
      )}
    </main>
  );
}
