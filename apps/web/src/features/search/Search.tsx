import { useState } from "react";
import { useNavigate } from "react-router";
import { useAssetSearch } from "./useAssetSearch.js";

export default function Search() {
  const [query, setQuery] = useState("");
  const { results, loading, error } = useAssetSearch(query);
  const navigate = useNavigate();

  function handleSelect(symbol: string) {
    setQuery("");
    navigate(`/assets/${encodeURIComponent(symbol)}`);
  }

  return (
    <section className="forager-app__search">
      <label htmlFor="stock-search">Search:</label>

      <input
        id="stock-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder=""
        autoComplete="off"
      />

      {loading && <p>Searching...</p>}

      {error && <p role="alert">{error}</p>}

      {!loading && !error && query.trim() && results.length === 0 && (
        <p>No matching stocks found.</p>
      )}

      {results.length > 0 && (
        <ul>
          {results.map((result) => (
            <li key={`${result.symbol}-${result.exchange ?? ""}`}>
              <button
                type="button"
                onClick={() => handleSelect(result.symbol)}
              >
                <img
                  src={`https://financialmodelingprep.com/image-stock/${result.symbol}.png`}
                  alt={`${result.symbol} logo`}
                />
                <strong>{result.symbol}</strong>
                <span> — {result.name}</span>
                {result.exchangeFullName && (
                  <small> ({result.exchangeFullName})</small>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}