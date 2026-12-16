
import { Outlet } from "react-router-dom";

import usePermissions from
  "../hooks/usePermissions";

import Unauthorized from
  "../pages/Unauthorized";

function PermissionRoute({
  action,
  path,
  children,
}) {
  const { can, canAccess } = usePermissions();

  const allowed =
    (action !== undefined ||
      path !== undefined) &&
    (action === undefined || can(action)) &&
    (path === undefined || canAccess(path));

  if (!allowed) {
    return <Unauthorized />;
  }

  return children ?? <Outlet />;
}

export default PermissionRoute;
