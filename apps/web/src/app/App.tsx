import { useEffect, useState } from "react";
import { Link, Route, Routes, useParams } from "react-router";


function SearchView() {
  return (
    <main>
      <h1>Forager</h1>
    </main>
  );
}

function AssetDetailView() {
  const [data, setData] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { symbol } = useParams<{ symbol: string }>();


  useEffect(() => {
    fetch(`/api/fundamentals/${symbol}/ratios`)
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
        setError(err instanceof Error ? err.message : "Request failed");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <main>
    <h1><Link to="/">Forager</Link></h1>

    {loading && <p>Loading...</p>}

    {error && <p>Error: {error}</p>}

    {Array.isArray(data) &&
      data.map((item, index) => (
        <div key={index}>
          <h2>{item.symbol}</h2>
          <p>P/E Ratio: {item.priceToEarningsRatio}</p>
          <p>D/E Ratio: {item.debtToEquityRatio}</p>
        </div>
      ))}
  </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<SearchView />} />
      <Route path="/asset/:symbol" element={<AssetDetailView />} />
    </Routes>
  );
}
