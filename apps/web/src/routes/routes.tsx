import { Route, Routes } from "react-router";
import App from "../app/App.js";
import Dashboard from "../features/dashboard/Dashboard.js";
import AssetDetails from "../features/asset-details/AssetDetails.js";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<App />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/assets/:symbol" element={<AssetDetails />} />
      </Route>
    </Routes>
  );
}