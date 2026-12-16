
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
import Profile from "../pages/profile/Profile";
import ProtectedRoute from "./ProtectedRoute";
import PublicRoute from "./PublicRoute";
import PermissionRoute from "./PermissionRoute";

function ProfilePlaceholder() {
  const { i18n } = useTranslation();

  return (
    <PagePlaceholder
      title={
        i18n.resolvedLanguage?.startsWith("hi")
          ? "मेरी प्रोफ़ाइल"
          : "My profile"
      }
    />
  );
}
function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicRoute />}>
        <Route
          path="/login"
          element={<Login />}
        />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route
            index
            element={
              <Navigate
                to="/dashboard"
                replace
              />
            }
          />

          <Route
            path="/dashboard"
            element={
              <PermissionRoute path="/dashboard">
                <Dashboard />
              </PermissionRoute>
            }
          />

          <Route
            path="/billing"
            element={
              <PermissionRoute path="/billing">
                <Billing />
              </PermissionRoute>
            }
          />

          <Route
            path="/products"
            element={
              <PermissionRoute path="/products">
                <Products />
              </PermissionRoute>
            }
          />

          <Route
            path="/inventory"
            element={
              <PermissionRoute path="/inventory">
                <Inventory />
              </PermissionRoute>
            }
          />

          <Route
            path="/sales"
            element={
              <PermissionRoute path="/sales">
                <Sales />
              </PermissionRoute>
            }
          />

          <Route
            path="/customers"
            element={
              <PermissionRoute path="/customers">
                <Customers />
              </PermissionRoute>
            }
          />

          <Route
            path="/expenses"
            element={
              <PermissionRoute path="/expenses">
                <Expenses />
              </PermissionRoute>
            }
          />

          <Route
            path="/settings"
            element={
              <PermissionRoute path="/settings">
                <Settings />
              </PermissionRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <PermissionRoute path="/profile">
                <Profile />
              </PermissionRoute>
            }
          />

          <Route
            path="*"
            element={<NotFound />}
          />
        </Route>
      </Route>
    </Routes>
  );
}

export default AppRoutes;
