
import { useMemo } from "react";
import { useSelector } from "react-redux";

import {
  selectCurrentUser,
  selectIsAuthenticated,
} from "../features/auth/authSelectors";

import {
  hasPermission,
  canPerformAction,
  canAccessRoute,
  getUserCapabilities,
  getEffectivePermissions,
  filterNavigationItems,
} from "../utils/permissions";

function usePermissions() {
  const currentUser = useSelector(
    selectCurrentUser
  );

  const isAuthenticated = useSelector(
    selectIsAuthenticated
  );

  const user = isAuthenticated
    ? currentUser
    : null;

  return useMemo(() => {
    const capabilities =
      getUserCapabilities(user);

    return {
      user,
      role: user?.role || null,

      isOwner: user?.role === "owner",
      isManager: user?.role === "manager",
      isStaff: user?.role === "staff",

      permissions:
        getEffectivePermissions(user),

      capabilities,

      hasPermission: (permission) =>
        hasPermission(user, permission),

      can: (action) =>
        canPerformAction(user, action),

      canAccess: (path) =>
        canAccessRoute(user, path),

      filterNavigation: (items) =>
        filterNavigationItems(items, user),
    };
  }, [user]);
}

export default usePermissions;
