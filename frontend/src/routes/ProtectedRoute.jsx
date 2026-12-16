
import { useSelector } from "react-redux";

import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import {
  selectIsAuthenticated,
  selectIsInitialized,
  selectAuthInitializing,
} from "../features/auth/authSelectors";

import {
  hasAccessToken,
} from "../utils/tokenStorage";

import SessionLoader from
  "../components/common/SessionLoader";

import SessionRecovery from
  "../components/common/SessionRecovery";

function ProtectedRoute({ children }) {
  const location = useLocation();

  const isAuthenticated = useSelector(
    selectIsAuthenticated
  );

  const isInitialized = useSelector(
    selectIsInitialized
  );

  const initializing = useSelector(
    selectAuthInitializing
  );

  // Wait until session verification finishes
  if (!isInitialized || initializing) {
    return <SessionLoader />;
  }

  // Token exists, but verification failed
  if (!isAuthenticated && hasAccessToken()) {
    return <SessionRecovery />;
  }

  // Authentication required
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname + location.search,
        }}
      />
    );
  }

  return children ?? <Outlet />;
}

export default ProtectedRoute;
