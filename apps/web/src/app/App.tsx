import { Link, Outlet } from "react-router";
import Search from "../features/search/Search.js";

export default function App() {
  return (
    <div className="forager-app">
      <header className="forager-app__header">
        <h1>
          <Link to="/">Forager</Link>
        </h1>
        <Search />
      </header>

      <Outlet />
    </div>
  );
}