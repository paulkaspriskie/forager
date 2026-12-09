import { Route, Routes } from "react-router";
import App from "../app/App.js";
import Dashboard from "../features/dashboard/Dashboard.js";
import AssetDashboard from "../features/asset-dashboard/AssetDashboard.js";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<App />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/assets/:symbol" element={<AssetDashboard />} />
      </Route>
    </Routes>
  );
}