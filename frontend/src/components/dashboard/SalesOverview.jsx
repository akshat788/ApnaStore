
import {
  Box,
  Card,
  Typography,
  Divider,
} from "@mui/material";

import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import usePermissions from "../../hooks/usePermissions";

import { ACTIONS } from "../../config/permissionConfig";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";

import formatCurrency from "../../utils/formatCurrency";

function SalesOverview() {
  const { t } = useTranslation();
  const { can } = usePermissions();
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
  ].filter((stat) =>
    stat.id !== "lowStock" ||
    can(ACTIONS.MANAGE_INVENTORY)
  );
  return (
    <Card
      variant="outlined"
      sx={{
        width: "100%",
        borderRadius: "16px",
        boxShadow: "none",
        p: { xs: 2, sm: 3 },
      }}
    >
      {/* Section Header */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) auto",
          alignItems: "center",
          width: "100%",
          gap: 2,
          mb: 2.5,
        }}
      >
        <Typography
          variant="subtitle2"
          color="text.secondary"
          fontWeight={500}
        >
          {t("dashboard.todayPerformance")}
        </Typography>

        {/* Right Aligned Trending Icon */}
        <Box
          sx={{
            width: 40,
            height: 40,
            justifySelf: "end",
            borderRadius: "10px",
            backgroundColor: "primary.light",
            color: "primary.dark",
            display: "grid",
            placeItems: "center",
          }}
        >
          <TrendingUpRoundedIcon />
        </Box>
      </Box>

      {/* Main Sales Amount */}
      <Box sx={{ mb: 3 }}>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mb: 0.75 }}
        >
          {t("dashboard.todaySales")}
        </Typography>

        <Typography
          sx={{
            fontSize: {
              xs: "2rem",
              sm: "2.5rem",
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
            `repeat(${stats.length}, minmax(0, 1fr))`,
          gap: { xs: 1, sm: 3 },
          pt: 2.5,
        }}
      >
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <Box
              key={stat.id}
              sx={{
                minWidth: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                gap: 0.75,
              }}
            >
              <Icon
                sx={{
                  fontSize: 20,
                  color: stat.warning
                    ? "warning.main"
                    : "text.secondary",
                }}
              />

              <Typography
                color="text.secondary"
                sx={{
                  fontSize: {
                    xs: "0.7rem",
                    sm: "0.8rem",
                  },
                }}
              >
                {stat.label}
              </Typography>

              <Typography
                sx={{
                  fontSize: {
                    xs: "1.3rem",
                    sm: "1.6rem",
                  },
                  fontWeight: 600,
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
    </Card>
  );
}

export default SalesOverview;
