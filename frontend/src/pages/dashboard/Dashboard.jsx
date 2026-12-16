import {
  Box,
  Stack,
  Typography,
} from "@mui/material";

import { useTranslation } from "react-i18next";

import DashboardHeader from "../../components/dashboard/DashboardHeader";

import SalesOverview from "../../components/dashboard/SalesOverview";

import QuickActions from "../../components/dashboard/QuickActions";

import RecentSales from "../../components/dashboard/RecentSales";

function Dashboard() {
  const { t } = useTranslation();

  return (
    <Box
      sx={{
        width: "100%",
        maxWidth: 1200,
        mx: "auto",
        minWidth: 0,
      }}
    >
      <Stack
        spacing={{
          xs: 3,
          sm: 4,
          lg: 4.5,
        }}
      >
        {/* Dashboard Introduction */}
        <DashboardHeader />

        {/* Business Overview */}
        <SalesOverview />

        {/* Essential Shortcuts */}
        <QuickActions />

        {/* Latest Transactions */}
        <RecentSales />

        {/* Temporary Development Notice */}
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ textAlign: "center" }}
        >
          {t("dashboard.dataNotConnected")}
        </Typography>
      </Stack>
    </Box>
  );
}

export default Dashboard;
