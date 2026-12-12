
import {
  Box,
  Card,
  Stack,
  Typography,
  Divider,
} from "@mui/material";

import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";

import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";

import formatCurrency from "../../utils/formatCurrency";

function SalesOverview() {
  const { t } = useTranslation();

  const summary = useSelector(
    (state) => state.sales.summary
  );

  const products = useSelector(
    (state) => state.products.items
  );

  const lowStockItems = useSelector(
    (state) => state.inventory.lowStockItems
  );

  const stats = [
    {
      id: "bills",
      label: t("dashboard.billsToday"),
      value: summary?.totalBills ?? 0,
      icon: ReceiptLongRoundedIcon,
    },
    {
      id: "products",
      label: t("dashboard.totalProducts"),
      value: products.length,
      icon: Inventory2RoundedIcon,
    },
    {
      id: "lowStock",
      label: t("dashboard.lowStock"),
      value: lowStockItems.length,
      icon: WarningAmberRoundedIcon,
      warning: lowStockItems.length > 0,
    },
  ];

  return (
    <Card
      variant="outlined"
      sx={{
        borderRadius: 3,
        boxShadow: "none",
        p: { xs: 2.5, sm: 3, lg: 4 },
      }}
    >
      <Stack spacing={3}>
        {/* Section Heading */}
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
        >
          <Typography
            variant="subtitle2"
            color="text.secondary"
            fontWeight={500}
          >
            {t("dashboard.todayPerformance")}
          </Typography>

          <Box
            sx={{
              width: 42,
              height: 42,
              borderRadius: 2.5,
              backgroundColor: "primary.light",
              color: "primary.dark",
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
            }}
          >
            <TrendingUpRoundedIcon />
          </Box>
        </Stack>

        {/* Main Sales Figure */}
        <Box>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mb: 1 }}
          >
            {t("dashboard.todaySales")}
          </Typography>

          <Typography
            sx={{
              fontSize: {
                xs: "2rem",
                sm: "2.5rem",
                lg: "3rem",
              },
              fontWeight: 700,
              letterSpacing: "-0.04em",
              lineHeight: 1.2,
              color: "primary.dark",
              fontVariantNumeric: "tabular-nums",
              overflowWrap: "anywhere",
            }}
          >
            {formatCurrency(
              summary?.todaySalesPaise ?? 0
            )}
          </Typography>
        </Box>

        <Divider />

        {/* Secondary Statistics */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns:
              "repeat(3, minmax(0, 1fr))",

            gap: { xs: 1, sm: 3 },
          }}
        >
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <Box key={stat.id} sx={{ minWidth: 0 }}>
                <Icon
                  sx={{
                    fontSize: 19,
                    color: stat.warning
                      ? "warning.main"
                      : "text.secondary",
                    mb: 0.75,
                  }}
                />

                <Typography
                  color="text.secondary"
                  sx={{
                    fontSize: {
                      xs: "0.7rem",
                      sm: "0.8rem",
                    },
                    mb: 0.75,
                  }}
                >
                  {stat.label}
                </Typography>

                <Typography
                  sx={{
                    fontSize: {
                      xs: "1.35rem",
                      sm: "1.75rem",
                    },
                    fontWeight: 600,
                    letterSpacing: "-0.025em",
                    color: stat.warning
                      ? "warning.dark"
                      : "text.primary",
                    fontVariantNumeric: "tabular-nums",
                    overflowWrap: "anywhere",
                  }}
                >
                  {stat.value}
                </Typography>
              </Box>
            );
          })}
        </Box>
      </Stack>
    </Card>
  );
}

export default SalesOverview;
