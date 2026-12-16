
import {
  Box,
  Paper,
  BottomNavigation,
  BottomNavigationAction,
} from "@mui/material";

import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import usePermissions from "../../hooks/usePermissions";
import {
  useLocation,
  useNavigate,
} from "react-router-dom";

import { useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";

import { setSidebarOpen } from "../../features/settings/settingsSlice";

export const MOBILE_NAV_HEIGHT = 72;

const mobileNavigationItems = [
  {
    id: "home",
    path: "/dashboard",
    label: "navigation.home",
    icon: HomeRoundedIcon,
  },
  {
    id: "products",
    path: "/products",
    label: "navigation.products",
    icon: Inventory2RoundedIcon,
  },
  {
    id: "billing",
    path: "/billing",
    label: "navigation.billing",
    icon: ReceiptLongRoundedIcon,
  },
  {
    id: "customers",
    path: "/customers",
    label: "navigation.khata",
    icon: MenuBookRoundedIcon,
  },
  {
    id: "more",
    path: null,
    label: "navigation.more",
    icon: MenuRoundedIcon,
  },
];

function MobileBottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { filterNavigation } = usePermissions();

  const visibleItems = filterNavigation(
    mobileNavigationItems
  );
  const currentItem = mobileNavigationItems.find(
    (item) =>
      item.path &&
      (location.pathname === item.path ||
        location.pathname.startsWith(`${item.path}/`))
  );

  const activeTab = currentItem?.id || "more";

  const handleNavigation = (_, newValue) => {
    if (newValue === "more") {
      dispatch(setSidebarOpen(true));
      return;
    }

    const selectedItem = mobileNavigationItems.find(
      (item) => item.id === newValue
    );

    if (selectedItem?.path) {
      navigate(selectedItem.path);
    }
  };

  return (
    <Paper
      component="nav"
      aria-label={t("navigation.mobileNavigation")}
      elevation={0}
      sx={{
        display: {
          xs: "block",
          md: "none",
        },

        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,

        zIndex: (theme) => theme.zIndex.appBar,

        backgroundColor: "background.paper",
        borderTop: "1px solid",
        borderColor: "divider",
        borderRadius: 0,

        pb: "env(safe-area-inset-bottom, 0px)",

        boxShadow: "0 -4px 20px rgba(0,0,0,0.04)",
      }}
    >
      <BottomNavigation
        showLabels
        value={activeTab}
        onChange={handleNavigation}
        sx={{
          height: MOBILE_NAV_HEIGHT,
          backgroundColor: "transparent",
          px: 0.5,
        }}
      >
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const isBilling = item.id === "billing";
          const isActive = activeTab === item.id;

          return (
            <BottomNavigationAction
              key={item.id}
              value={item.id}
              label={t(item.label)}
              aria-current={
                isActive && item.path ? "page" : undefined
              }
              icon={
                <Box
                  sx={{
                    width: isBilling ? 44 : 36,
                    height: isBilling ? 44 : 32,

                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",

                    borderRadius: isBilling
                      ? "50%"
                      : 2,

                    backgroundColor: isBilling
                      ? "primary.main"
                      : isActive
                        ? "primary.light"
                        : "transparent",

                    color: isBilling
                      ? "#FFFFFF"
                      : isActive
                        ? "primary.dark"
                        : "text.secondary",

                    transition: "all 200ms ease",
                  }}
                >
                  <Icon
                    sx={{
                      fontSize: isBilling ? 25 : 23,
                    }}
                  />
                </Box>
              }
              sx={{
                minWidth: 0,
                maxWidth: "none",
                flex: 1,

                px: 0.25,
                py: 0.5,
                gap: 0.4,

                color: isBilling
                  ? "primary.dark"
                  : "text.secondary",

                "&.Mui-selected": {
                  color: "primary.dark",
                },

                "& .MuiBottomNavigationAction-label": {
                  fontSize: "0.65rem",
                  fontWeight: isActive || isBilling
                    ? 600
                    : 400,

                  whiteSpace: "nowrap",
                },

                "& .MuiBottomNavigationAction-label.Mui-selected":
                {
                  fontSize: "0.65rem",
                },
              }}
            />
          );
        })}
      </BottomNavigation>
    </Paper>
  );
}

export default MobileBottomNav;
