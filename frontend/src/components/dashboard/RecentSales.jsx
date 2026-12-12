
import {
  Box,
  Card,
  Stack,
  Typography,
  Button,
  Divider,
} from "@mui/material";

import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";

import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import formatCurrency from "../../utils/formatCurrency";

function RecentSales() {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const bills = useSelector(
    (state) => state.sales.bills
  );

  const recentBills = [...bills]
    .sort(
      (a, b) =>
        (Date.parse(b.createdAt) || 0) -
        (Date.parse(a.createdAt) || 0)
    )
    .slice(0, 5);

  const formatDate = (value) => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "—";
    }

    return new Intl.DateTimeFormat(
      i18n.resolvedLanguage === "hi"
        ? "hi-IN"
        : "en-IN",
      {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
        timeZone: "Asia/Kolkata",
      }
    ).format(date);
  };

  return (
    <Card
      variant="outlined"
      sx={{
        borderRadius: 3,
        boxShadow: "none",
      }}
    >
      {/* Section Header */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={1}
        sx={{ p: { xs: 2, sm: 3 } }}
      >
        <Typography
          component="h2"
          variant="h6"
          fontWeight={600}
        >
          {t("dashboard.recentSales")}
        </Typography>

        <Button
          size="small"
          endIcon={<ArrowForwardRoundedIcon />}
          onClick={() => navigate("/sales")}
          sx={{
            whiteSpace: "nowrap",
            flexShrink: 0,
            color: "primary.dark",
          }}
        >
          {t("dashboard.viewAll")}
        </Button>
      </Stack>

      <Divider />

      {/* Empty State */}
      {recentBills.length === 0 ? (
        <Stack
          spacing={1.5}
          alignItems="center"
          textAlign="center"
          sx={{
            px: 3,
            py: { xs: 4, sm: 6 },
          }}
        >
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: 3,
              backgroundColor: "background.default",
              color: "text.secondary",
              display: "grid",
              placeItems: "center",
            }}
          >
            <ReceiptLongOutlinedIcon
              sx={{ fontSize: 28 }}
            />
          </Box>

          <Typography
            variant="subtitle2"
            fontWeight={600}
          >
            {t("dashboard.noSales")}
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ maxWidth: 280 }}
          >
            {t("dashboard.noSalesDescription")}
          </Typography>
        </Stack>
      ) : (
        <Stack divider={<Divider />}>
          {recentBills.map((bill) => (
            <Stack
              key={bill._id || bill.billNumber}
              direction="row"
              alignItems="center"
              spacing={1.5}
              sx={{
                px: { xs: 2, sm: 3 },
                py: 2,
              }}
            >
              <Box
                sx={{
                  width: 42,
                  height: 42,
                  borderRadius: 2,
                  backgroundColor: "primary.light",
                  color: "primary.dark",
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                }}
              >
                <ReceiptLongOutlinedIcon
                  fontSize="small"
                />
              </Box>

              <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Typography
                  variant="body2"
                  fontWeight={600}
                  noWrap
                >
                  #{bill.billNumber || bill._id}
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  {formatDate(bill.createdAt)}
                </Typography>
              </Box>

              <Typography
                variant="body2"
                fontWeight={600}
                sx={{
                  flexShrink: 0,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {formatCurrency(bill.totalPaise)}
              </Typography>
            </Stack>
          ))}
        </Stack>
      )}
    </Card>
  );
}

export default RecentSales;
