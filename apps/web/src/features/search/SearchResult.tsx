import { useEffect, useState } from "react";
import { useParams } from "react-router";


export default function SearchResult() {
  const [data, setData] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { symbol } = useParams<{ symbol: string }>();

  useEffect(() => {
    if (!symbol) return;
  
    const controller = new AbortController();
  
    setLoading(true);
    setError(null);
    setData(null);
  
    fetch(`/api/fundamentals/${symbol}/ratios`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP error: ${response.status}`);
        }
  
        return response.json();
      })
      .then((result) => {
        setData(result);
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
    <div>
      {loading && <p>Loading...</p>}

      {error && <p>Error: {error}</p>}

      {Array.isArray(data) &&
        data.map((item, index) => (
          <div key={index}>
            <h2>{item.symbol}</h2>
            <p>P/E Ratio: {item.priceToEarningsRatioTTM}</p>
            <p>D/E Ratio: {item.debtToEquityRatioTTM}</p>
            <p>FCF Per Share: {item.freeCashFlowPerShareTTM}</p>
          </div>
        ))}
    </div>
  );
}