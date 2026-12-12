
import { useEffect } from "react";

import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Stack,
  Tooltip,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import MenuOpenRoundedIcon from "@mui/icons-material/MenuOpenRounded";

import {
  Outlet,
  useLocation,
} from "react-router-dom";

import {
  useDispatch,
  useSelector,
} from "react-redux";

import { useTranslation } from "react-i18next";

import Sidebar from "../components/navigation/Sidebar";

import MobileBottomNav, {
  MOBILE_NAV_HEIGHT,
} from "../components/navigation/MobileBottomNav";

import LanguageSwitcher from "../components/common/LanguageSwitcher";

import {
  toggleSidebar,
  toggleDesktopSidebar,
  setSidebarOpen,
} from "../features/settings/settingsSlice";

import {
  navigationItems,
  HEADER_HEIGHT,
} from "../components/navigation/navigationConfig";

function MainLayout() {
  const theme = useTheme();
  const dispatch = useDispatch();
  const location = useLocation();
  const { t } = useTranslation();

  const isDesktop = useMediaQuery(
    theme.breakpoints.up("md")
  );

  const {
    sidebarOpen,
    desktopSidebarOpen,
  } = useSelector((state) => state.settings);

  const isSidebarVisible = isDesktop
    ? desktopSidebarOpen
    : sidebarOpen;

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

  const handleSidebarToggle = () => {
    if (isDesktop) {
      dispatch(toggleDesktopSidebar());
    } else {
      dispatch(toggleSidebar());
    }
  };

  const currentPage = navigationItems.find(
    (item) =>
      location.pathname === item.path ||
      location.pathname.startsWith(`${item.path}/`)
  );

  const pageTitle = currentPage
    ? t(currentPage.label)
    : "ApnaStore";

  const toggleLabel = isSidebarVisible
    ? t("navigation.hideSidebar")
    : t("navigation.showSidebar");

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
        {/* Responsive Header */}
        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            backgroundColor: "background.paper",
            color: "text.primary",
            borderBottom: "1px solid",
            borderColor: "divider",
          }}
        >
          <Toolbar
            disableGutters
            sx={{
              minHeight: `${HEADER_HEIGHT}px !important`,
              px: { xs: 1.5, sm: 2, md: 3 },
              gap: { xs: 1, sm: 2 },
            }}
          >
            {/* Sidebar Toggle Button */}
            <Tooltip title={toggleLabel}>
              <IconButton
                aria-label={toggleLabel}
                aria-expanded={isSidebarVisible}
                onClick={handleSidebarToggle}
                sx={{
                  flexShrink: 0,
                  width: 44,
                  height: 44,
                  borderRadius: 2,
                  color: "primary.dark",
                  backgroundColor: "primary.light",

                  "&:hover": {
                    backgroundColor: "primary.light",
                  },
                }}
              >
                {isSidebarVisible ? (
                  <MenuOpenRoundedIcon />
                ) : (
                  <MenuRoundedIcon />
                )}
              </IconButton>
            </Tooltip>

            {/* Current Page Title */}
            <Typography
              variant="h6"
              noWrap
              sx={{
                flexGrow: 1,
                minWidth: 0,
                fontWeight: 600,
                fontSize: {
                  xs: "1rem",
                  sm: "1.125rem",
                },
              }}
            >
              {pageTitle}
            </Typography>

            {/* Language Switcher */}
            <Stack
              direction="row"
              alignItems="center"
              sx={{ flexShrink: 0 }}
            >
              <LanguageSwitcher />
            </Stack>
          </Toolbar>
        </AppBar>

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
