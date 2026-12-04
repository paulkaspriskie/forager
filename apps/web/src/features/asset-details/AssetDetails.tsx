import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { formatNumTwoDecimals, getNumberColorClass } from "../../utils/index.js";


export default function AssetDetails() {

  interface Quote {
    name: string;
    symbol: string;
    price: number;
    change: number;
    changePercentage: number;
  }

  const [quote, setQuote] = useState<Quote | null>(null);  const [ratios, setRatios] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { symbol } = useParams<{ symbol: string }>();

  useEffect(() => {
    if (!symbol) return;

    const controller = new AbortController();

    setLoading(true);
    setError(null);
    setQuote(null);
    setRatios(null);

    const encodedSymbol = encodeURIComponent(symbol);

    Promise.all([
      fetch(`/api/market/quote/${encodedSymbol}`, {
        signal: controller.signal,
      }),
      fetch(`/api/fundamentals/${encodedSymbol}/ratios`, {
        signal: controller.signal,
      }),
    ])
      .then(async ([quoteResponse, ratiosResponse]) => {
        if (!quoteResponse.ok) {
          throw new Error(`Quote request failed: ${quoteResponse.status}`);
        }

        if (!ratiosResponse.ok) {
          throw new Error(`Ratios request failed: ${ratiosResponse.status}`);
        }

        return Promise.all([
          quoteResponse.json(),
          ratiosResponse.json(),
        ]);
      })
      .then(([quoteData, ratiosData]) => {
        setQuote(quoteData);
        setRatios(ratiosData);
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === "AbortError") return;

        setError(err instanceof Error ? err.message : "Request failed");
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [symbol]);

  return (
    <main className="forager-app__main">
      {loading && <p>Loading...</p>}

      {error && <p>Error: {error}</p>}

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
              <span  className={getNumberColorClass(quote.changePercentage)}> 
                {formatNumTwoDecimals(quote.changePercentage)}%
              </span>
            </h3>
          </div>
          <hr/>
        </section>
      )}

      {Array.isArray(ratios) &&
        ratios.map((item, index) => (
          <section key={index}>
            <h2>Key Stats</h2>
            <p>P/E Ratio (TTM): {formatNumTwoDecimals(item.priceToEarningsRatioTTM)}</p>
            <p>D/E Ratio (TTM): {formatNumTwoDecimals(item.debtToEquityRatioTTM)}</p>
            <p>FCF Per Share: {formatNumTwoDecimals(item.freeCashFlowPerShareTTM)}</p>
          </section>
        ))}
    </main>
  );
}