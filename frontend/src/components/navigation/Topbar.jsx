
import {
  AppBar,
  Toolbar,
  Box,
  Typography,
  IconButton,
  Tooltip,
  Divider,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import MenuOpenRoundedIcon from "@mui/icons-material/MenuOpenRounded";

import { useLocation } from "react-router-dom";

import {
  useDispatch,
  useSelector,
} from "react-redux";

import { useTranslation } from "react-i18next";

import LanguageSwitcher from "../common/LanguageSwitcher";
import ConnectionStatus from "./ConnectionStatus";
import ProfileMenu from "./ProfileMenu";

import {
  toggleSidebar,
  toggleDesktopSidebar,
} from "../../features/settings/settingsSlice";

import {
  navigationItems,
  HEADER_HEIGHT,
} from "./navigationConfig";

function Topbar() {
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
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        backgroundColor: "background.paper",
        color: "text.primary",
        borderBottom: "1px solid",
        borderColor: "divider",

        pt: "env(safe-area-inset-top, 0px)",
      }}
    >
      <Toolbar
        disableGutters
        sx={{
          minHeight: `${HEADER_HEIGHT}px !important`,

          px: {
            xs: 1,
            sm: 2,
            md: 3,
          },

          gap: {
            xs: 0.75,
            sm: 1.5,
            lg: 2,
          },
        }}
      >
        {/* Sidebar Toggle */}
        <Tooltip title={toggleLabel}>
          <IconButton
            onClick={handleSidebarToggle}
            aria-label={toggleLabel}
            aria-expanded={isSidebarVisible}
            sx={{
              width: { xs: 40, sm: 44 },
              height: { xs: 40, sm: 44 },
              flexShrink: 0,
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
        <Box
          sx={{
            flexGrow: 1,
            minWidth: 0,
            overflow: "hidden",
          }}
        >
          <Typography
            variant="h6"
            fontWeight={600}
            noWrap
            title={pageTitle}
            sx={{
              fontSize: {
                xs: "0.875rem",
                sm: "1rem",
                lg: "1.125rem",
              },
            }}
          >
            {pageTitle}
          </Typography>

          <Typography
            variant="caption"
            color="text.secondary"
            sx={{
              display: {
                xs: "none",
                lg: "block",
              },
            }}
          >
            {t("navigation.storeManagement")}
          </Typography>
        </Box>

        {/* Online and Sync Status */}
        <ConnectionStatus />

        {/* Language Switcher */}
        <Box
          sx={{
            flexShrink: 0,

            "& .MuiToggleButton-root": {
              px: { xs: 0.75, sm: 1.5 },
              py: 0.75,
              fontSize: {
                xs: "0.65rem",
                sm: "0.75rem",
              },
            },
          }}
        >
          <LanguageSwitcher />
        </Box>

        <Divider
          orientation="vertical"
          flexItem
          sx={{
            my: 2,

            display: {
              xs: "none",
              sm: "block",
            },
          }}
        />

        {/* Profile Menu */}
        <ProfileMenu />
      </Toolbar>
    </AppBar>
  );
}

export default Topbar;
