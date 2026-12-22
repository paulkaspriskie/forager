import { useCallback, useEffect, useRef, useState } from "react";
import type { IncomeStatement } from "./useAssetDetails.js";

/**
 * Loads a symbol's annual income statements on demand.
 *
 * Nothing is fetched until `load()` is called, so the annual endpoint is only
 * hit when the user asks for it. Once loaded, the result is kept for the life
 * of the component, and further `load()` calls do nothing. A failed request
 * can be retried by calling `load()` again.
 *
 * The hook assumes `symbol` doesn't change; mount the owning component with
 * `key={symbol}` so a new symbol starts fresh.
 */
export default function useAnnualIncomeStatement(symbol: string) {
  const [statements, setStatements] = useState<IncomeStatement[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  // Cancel an in-flight request if the component unmounts.
  useEffect(() => () => controllerRef.current?.abort(), []);

  const load = useCallback(async () => {
    // Already loaded, or a request is in flight.
    if (statements !== null || controllerRef.current) return;

    const controller = new AbortController();
    controllerRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/fundamentals/${encodeURIComponent(symbol)}/income-statement/annual`,
        { signal: controller.signal },
      );

      if (!response.ok) {
        throw new Error("Failed to fetch annual income statement.");
      }

      setStatements((await response.json()) as IncomeStatement[]);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;

      setError(
        err instanceof Error ? err.message : "An unexpected error occurred.",
      );
    } finally {
      if (!controller.signal.aborted) {
        controllerRef.current = null;
        setLoading(false);
      }
    }
  }, [symbol, statements]);

  return { statements, loading, error, load };
}
