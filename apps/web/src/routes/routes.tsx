import { Route, Routes } from "react-router";
import App from "../app/App.js";
import Dashboard from "../features/dashboard/Dashboard.js";
import SearchResult from "../features/search/SearchResult.js";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<App />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/assets/:symbol" element={<SearchResult />} />
      </Route>
    </Routes>
  );
}