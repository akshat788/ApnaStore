
import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import MainLayout from "../layouts/MainLayout";

import Login from "../pages/auth/Login";
import Dashboard from "../pages/dashboard/Dashboard";
import Billing from "../pages/billing/Billing";
import Products from "../pages/products/Products";
import Inventory from "../pages/inventory/Inventory";
import Sales from "../pages/sales/Sales";
import Customers from "../pages/customers/Customers";
import Expenses from "../pages/expenses/Expenses";
import Settings from "../pages/settings/Settings";
import NotFound from "../pages/NotFound";

function AppRoutes() {
  return (
    <Routes>
      {/* Default Route */}
      <Route
        path="/"
        element={<Navigate to="/dashboard" replace />}
      />

      {/* Public Route */}
      <Route path="/login" element={<Login />} />

      {/* Main Application Routes */}
      <Route element={<MainLayout />}>
        <Route path="dashboard" element={<Dashboard />} />

        <Route path="billing" element={<Billing />} />

        <Route path="products" element={<Products />} />

        <Route path="inventory" element={<Inventory />} />

        <Route path="sales" element={<Sales />} />

        <Route path="customers" element={<Customers />} />

        <Route path="expenses" element={<Expenses />} />

        <Route path="settings" element={<Settings />} />
      </Route>

      {/* Invalid Route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;
