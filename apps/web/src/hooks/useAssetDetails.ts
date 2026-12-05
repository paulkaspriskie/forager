
import { useEffect, useState } from "react";

interface Quote {
  name: string;
  symbol: string;
  price: number;
  change: number;
  changePercentage: number;
}

interface HistoricalPrice {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface Ratio {
  priceToEarningsRatioTTM: number;
  debtToEquityRatioTTM: number;
  freeCashFlowPerShareTTM: number;
}

export default function useAssetDetails(symbol: string | undefined) {
  const [quote, setQuote] = useState<Quote | null>(null);
  const [ratios, setRatios] = useState<Ratio[]>([]);
  const [history, setHistory] = useState<HistoricalPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!symbol) {
      setLoading(false);
      return;
    }

    const currentSymbol = symbol;
    const controller = new AbortController();
    const encodedSymbol = encodeURIComponent(currentSymbol);

    async function fetchAssetDetails() {
      try {
        setLoading(true);
        setError(null);

        setQuote(null);
        setRatios([]);
        setHistory([]);

        const [quoteResponse, ratiosResponse, historyResponse] =
          await Promise.all([
            fetch(`/api/market/quote/${encodedSymbol}`, {
              signal: controller.signal,
            }),
            fetch(`/api/fundamentals/${encodedSymbol}/ratios`, {
              signal: controller.signal,
            }),
            fetch(`/api/market/history/${encodedSymbol}`, {
              signal: controller.signal,
            }),
          ]);

        if (!quoteResponse.ok || !ratiosResponse.ok || !historyResponse.ok) {
          throw new Error("Failed to fetch asset details.");
        }

        const [quoteData, ratiosData, historyData] = await Promise.all([
          quoteResponse.json() as Promise<Quote>,
          ratiosResponse.json() as Promise<Ratio[]>,
          historyResponse.json() as Promise<HistoricalPrice[]>,
        ]);

        setQuote(quoteData);
        setRatios(ratiosData);
        setHistory(historyData);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;

        setError(
          err instanceof Error ? err.message : "An unexpected error occurred.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchAssetDetails();

    return () => controller.abort();
  }, [symbol]);

  return {
    quote,
    ratios,
    history,
    loading,
    error,
  };
}
