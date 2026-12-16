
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
  selectCurrentStore,
} from "../../features/auth/authSelectors";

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

  const { t, i18n } = useTranslation();

  const store = useSelector(selectCurrentStore);

  const storeName =
    (i18n.resolvedLanguage?.startsWith("hi")
      ? store?.nameHindi?.trim()
      : "") ||
    store?.name?.trim() ||
    "ApnaStore";

  const isDesktop = useMediaQuery(
    theme.breakpoints.up("md")
  );

  const isLargeDesktop = useMediaQuery(
    theme.breakpoints.up("lg")
  );

  const {
    sidebarOpen,
    desktopSidebarOpen,
  } = useSelector((state) => state.settings);

  const isSidebarVisible = isDesktop
    ? desktopSidebarOpen
    : sidebarOpen;

  const isExpandedSidebar =
    isLargeDesktop && desktopSidebarOpen;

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

  const pageTitle =
    location.pathname === "/profile"
      ? t("profile.title")
      : currentPage
        ? t(currentPage.label)
        : t("navigation.storeManagement");

  const headerTitle = isExpandedSidebar
    ? pageTitle
    : storeName;

  const headerSubtitle = isExpandedSidebar
    ? t("navigation.storeManagement")
    : pageTitle;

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

        {/* Dynamic Store and Page Title */}
        <Box
          sx={{
            flexGrow: 1,
            minWidth: 0,
            overflow: "hidden",
          }}
        >
          <Tooltip title={headerTitle}>
            <Typography
              variant="h6"
              noWrap
              sx={{
                fontWeight: 600,
                lineHeight: 1.4,

                fontSize: {
                  xs: "0.875rem",
                  sm: "1rem",
                  lg: "1.125rem",
                },
              }}
            >
              {headerTitle}
            </Typography>
          </Tooltip>

          <Typography
            variant="caption"
            color="text.secondary"
            noWrap
            sx={{
              display: {
                xs: "none",
                sm: "block",
              },
              lineHeight: 1.4,
            }}
          >
            {headerSubtitle}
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
