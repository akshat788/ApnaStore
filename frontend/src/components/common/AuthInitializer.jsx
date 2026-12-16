
import { useEffect } from "react";

import {
  useDispatch,
  useSelector,
} from "react-redux";

import {
  restoreSession,
} from "../../features/auth/authThunks";

import {
  logout,
  sessionExpired,
} from "../../features/auth/authSlice";

import {
  selectIsInitialized,
  selectIsAuthenticated,
  selectAuthInitializing,
} from "../../features/auth/authSelectors";

import {
  SESSION_EXPIRED_EVENT,
} from "../../services/api";

import {
  hasAccessToken,
} from "../../utils/tokenStorage";

function AuthInitializer({ children }) {
  const dispatch = useDispatch();

  const isInitialized = useSelector(
    selectIsInitialized
  );

  const isAuthenticated = useSelector(
    selectIsAuthenticated
  );

  const initializing = useSelector(
    selectAuthInitializing
  );

  // Listen for session invalidation
  // and changes in other browser tabs
  useEffect(() => {
    const handleSessionExpired = () => {
      dispatch(sessionExpired());
    };

    const handleStorageChange = (event) => {
      if (event.storageArea !== localStorage) {
        return;
      }

      if (
        event.key !== "apnastore_access_token" &&
        event.key !== null
      ) {
        return;
      }

      dispatch(logout());

      if (hasAccessToken()) {
        dispatch(restoreSession());
      }
    };

    window.addEventListener(
      SESSION_EXPIRED_EVENT,
      handleSessionExpired
    );

    window.addEventListener(
      "storage",
      handleStorageChange
    );

    return () => {
      window.removeEventListener(
        SESSION_EXPIRED_EVENT,
        handleSessionExpired
      );

      window.removeEventListener(
        "storage",
        handleStorageChange
      );
    };
  }, [dispatch]);

  // Restore session on application startup
  useEffect(() => {
    if (!isInitialized) {
      dispatch(restoreSession());
    }
  }, [dispatch, isInitialized]);

  // Retry verification when connectivity returns
  useEffect(() => {
    const handleOnline = () => {
      if (
        !isAuthenticated &&
        !initializing &&
        hasAccessToken()
      ) {
        dispatch(restoreSession());
      }
    };

    window.addEventListener(
      "online",
      handleOnline
    );

    return () => {
      window.removeEventListener(
        "online",
        handleOnline
      );
    };
  }, [
    dispatch,
    isAuthenticated,
    initializing,
  ]);

  return children;
}

export default AuthInitializer;
