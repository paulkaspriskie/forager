import { Link, Route, Routes } from "react-router";
import Search from "../features/search/Search.js";
import SearchResult from "../features/search/SearchResult.js";


function SearchView() {
  return (
    <main className="forager-app">
      <header className="forager-app__header">
        <h1><Link to="/">Forager</Link></h1>
        <Search />
      </header>
    </main>
  );
}

function AssetDetailView() {
  return (
    <div className="forager-app">
      <header className="forager-app__header">
        <h1><Link to="/">Forager</Link></h1>
        <Search />
      </header>
      <SearchResult />
    </div>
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
