
import { useEffect, useState } from "react";

interface Quote {
  name: string;
  symbol: string;
  price: number;
  change: number;
  changePercentage: number;
  volume: number;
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
  priceToBookRatioTTM: number;
  debtToEquityRatioTTM: number;
  freeCashFlowPerShareTTM: number;
}

export interface IncomeStatement {
  date: string;
  symbol: string;
  period: string | null;
  fiscalYear: string | null;
  revenue: number | null;
  costOfRevenue: number | null;
  grossProfit: number | null;
  operatingExpenses: number | null;
  operatingIncome: number | null;
  ebitda: number | null;
  incomeBeforeTax: number | null;
  incomeTaxExpense: number | null;
  netIncome: number | null;
  eps: number | null;
  epsDiluted: number | null;
  weightedAverageShares: number | null;
  weightedAverageSharesDiluted: number | null;
}

interface HistoricalData {
  candles: HistoricalPrice[];
  averageVolume20Day: number | null;
}

export default function useAssetDetails(symbol: string | undefined) {
  const [quote, setQuote] = useState<Quote | null>(null);
  const [ratios, setRatios] = useState<Ratio[]>([]);
  const [history, setHistory] = useState<HistoricalPrice[]>([]);
  const [incomeStatement, setIncomeStatement] = useState<IncomeStatement[]>([]);
  const [averageVolume20Day, setAverageVolume20Day] = useState<number | null>(
    null,
  );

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
        setAverageVolume20Day(null);
        setIncomeStatement([]);

        const [
          quoteResponse,
          ratiosResponse,
          historyResponse,
          incomeStatementResponse,
        ] = await Promise.all([
          fetch(`/api/market/quote/${encodedSymbol}`, {
            signal: controller.signal,
          }),
          fetch(`/api/fundamentals/${encodedSymbol}/ratios`, {
            signal: controller.signal,
          }),
          fetch(`/api/market/history/${encodedSymbol}`, {
            signal: controller.signal,
          }),
          fetch(`/api/fundamentals/${encodedSymbol}/income-statement`, {
            signal: controller.signal,
          }),
        ]);

        if (
          !quoteResponse.ok ||
          !ratiosResponse.ok ||
          !historyResponse.ok ||
          !incomeStatementResponse.ok
        ) {
          throw new Error("Failed to fetch asset details.");
        }

        const [
          quoteData,
          ratiosData,
          historyData,
          incomeStatementData,
        ] = await Promise.all([
          quoteResponse.json() as Promise<Quote>,
          ratiosResponse.json() as Promise<Ratio[]>,
          historyResponse.json() as Promise<HistoricalData>,
          incomeStatementResponse.json() as Promise<IncomeStatement[]>,
        ]);

        setQuote(quoteData);
        setRatios(ratiosData);
        setHistory(historyData.candles);
        setAverageVolume20Day(historyData.averageVolume20Day);
        setIncomeStatement(incomeStatementData);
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
    averageVolume20Day,
    incomeStatement,
    loading,
    error,
  };
}
