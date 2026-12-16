
import { useSelector } from "react-redux";

import {
  Navigate,
  Outlet,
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

function PublicRoute({ children }) {
  const isAuthenticated = useSelector(
    selectIsAuthenticated
  );

  const isInitialized = useSelector(
    selectIsInitialized
  );

  const initializing = useSelector(
    selectAuthInitializing
  );

  if (!isInitialized || initializing) {
    return <SessionLoader />;
  }

  if (isAuthenticated) {
    return (
      <Navigate
        to="/dashboard"
        replace
      />
    );
  }

  if (hasAccessToken()) {
    return <SessionRecovery />;
  }

  return children ?? <Outlet />;
}

export default PublicRoute;
