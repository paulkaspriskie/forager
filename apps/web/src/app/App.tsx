import { Link, Route, Routes } from "react-router";
import Search from "../features/search/Search.js";
import SearchResult from "../features/search/SearchResult.js";


function SearchView() {
  return (
    <main>
      <h1><Link to="/">Forager</Link></h1>
      <Search />
    </main>
  );
}

function AssetDetailView() {
  return (
    <main>
      <h1><Link to="/">Forager</Link></h1>
      <Search />
      <SearchResult />
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<SearchView />} />
      <Route path="/assets/:symbol" element={<AssetDetailView />} />
    </Routes>
  );
}
