
import { useEffect } from "react";

import {
  Box,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import {
  Outlet,
  useLocation,
} from "react-router-dom";

import {
  useDispatch,
  useSelector,
} from "react-redux";

import Sidebar from "../components/navigation/Sidebar";
import Topbar from "../components/navigation/Topbar";

import MobileBottomNav, {
  MOBILE_NAV_HEIGHT,
} from "../components/navigation/MobileBottomNav";

import { setSidebarOpen } from "../features/settings/settingsSlice";

import useNetworkStatus from "../hooks/useNetworkStatus";

function MainLayout() {
  const theme = useTheme();
  const dispatch = useDispatch();
  const location = useLocation();

  useNetworkStatus();

  const isDesktop = useMediaQuery(
    theme.breakpoints.up("md")
  );

  const desktopSidebarOpen = useSelector(
    (state) => state.settings.desktopSidebarOpen
  );

  // Remember desktop sidebar preference
  useEffect(() => {
    localStorage.setItem(
      "apnastore_sidebar",
      String(desktopSidebarOpen)
    );
  }, [desktopSidebarOpen]);

  // Close mobile drawer on desktop
  useEffect(() => {
    if (isDesktop) {
      dispatch(setSidebarOpen(false));
    }
  }, [isDesktop, dispatch]);

  // Close mobile drawer when route changes
  useEffect(() => {
    dispatch(setSidebarOpen(false));
  }, [location.pathname, dispatch]);

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100dvh",
        backgroundColor: "background.default",
      }}
    >
      {/* Responsive Sidebar */}
      <Sidebar />

      {/* Main Application Area */}
      <Box
        sx={{
          flexGrow: 1,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Top Navigation Bar */}
        <Topbar />

        {/* Current Page Content */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            minWidth: 0,
            width: "100%",

            p: {
              xs: 1.5,
              sm: 2.5,
              md: 3,
              lg: 4,
            },

            pb: {
              xs: `calc(${MOBILE_NAV_HEIGHT}px + 16px + env(safe-area-inset-bottom, 0px))`,

              sm: `calc(${MOBILE_NAV_HEIGHT}px + 20px + env(safe-area-inset-bottom, 0px))`,

              md: 3,
              lg: 4,
            },
          }}
        >
          <Outlet />
        </Box>
      </Box>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav />
    </Box>
  );
}

export default MainLayout;
