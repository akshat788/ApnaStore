
import {
  Box,
  Typography,
  Stack,
  Button,
  Divider,
} from "@mui/material";

import { Outlet, NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";

import LanguageSwitcher from "../components/common/LanguageSwitcher";

const navigationItems = [
  { path: "/dashboard", label: "navigation.dashboard" },
  { path: "/billing", label: "navigation.billing" },
  { path: "/products", label: "navigation.products" },
  { path: "/inventory", label: "navigation.inventory" },
  { path: "/sales", label: "navigation.sales" },
  { path: "/customers", label: "navigation.customers" },
  { path: "/expenses", label: "navigation.expenses" },
  { path: "/settings", label: "navigation.settings" },
];

function MainLayout() {
  const { t } = useTranslation();

  return (
    <Box sx={{ minHeight: "100vh" }}>
      {/* Temporary Header */}
      <Box
        sx={{
          backgroundColor: "background.paper",
          px: { xs: 2, md: 4 },
          py: 2,
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
        >
          <Typography
            variant="h4"
            color="primary.dark"
            fontWeight={700}
          >
            ApnaStore
          </Typography>

          <LanguageSwitcher />
        </Stack>

        <Divider sx={{ my: 2 }} />

        {/* Temporary Navigation */}
        <Box
          sx={{
            display: "flex",
            gap: 1,
            overflowX: "auto",
          }}
        >
          {navigationItems.map((item) => (
            <Button
              key={item.path}
              component={NavLink}
              to={item.path}
              sx={{
                whiteSpace: "nowrap",
                flexShrink: 0,
                color: "text.secondary",

                "&.active": {
                  backgroundColor: "primary.light",
                  color: "primary.dark",
                },
              }}
            >
              {t(item.label)}
            </Button>
          ))}
        </Box>
      </Box>

      {/* Page Content */}
      <Box
        component="main"
        sx={{
          p: { xs: 2, md: 4 },
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}

export default MainLayout;
