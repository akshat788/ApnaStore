
import {
  Box,
  Card,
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
    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "-";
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
        width: "100%",
        borderRadius: "16px",
        boxShadow: "none",
      }}
    >
      {/* Section Header */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) auto",
          alignItems: "center",
          width: "100%",
          gap: 1,
          p: { xs: 2, sm: 2.5 },
          boxSizing: "border-box",
        }}
      >
        <Typography
          component="h2"
          variant="h6"
          fontWeight={600}
          sx={{
            minWidth: 0,
            fontSize: {
              xs: "1rem",
              sm: "1.125rem",
            },
          }}
        >
          {t("dashboard.recentSales")}
        </Typography>

        {/* Right Aligned View All Button */}
        <Button
          size="small"
          endIcon={<ArrowForwardRoundedIcon />}
          onClick={() => navigate("/sales")}
          sx={{
            justifySelf: "end",
            width: "fit-content",
            height: 36,
            minHeight: 36,
            maxHeight: 36,
            px: 1,
            py: 0,
            borderRadius: "8px",
            whiteSpace: "nowrap",
            color: "primary.dark",
            fontWeight: 600,

            "&:hover": {
              backgroundColor: "primary.light",
            },
          }}
        >
          {t("dashboard.viewAll")}
        </Button>
      </Box>

      <Divider />

      {/* Empty State */}
      {recentBills.length === 0 ? (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            width: "100%",
            gap: 1,
            minHeight: 180,
            px: 2,
            py: 3,
          }}
        >
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: "12px",
              backgroundColor: "background.default",
              color: "text.secondary",
              display: "grid",
              placeItems: "center",
              mb: 0.5,
            }}
          >
            <ReceiptLongOutlinedIcon
              sx={{ fontSize: 25 }}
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
            sx={{
              maxWidth: 280,
              textAlign: "center",
            }}
          >
            {t("dashboard.noSalesDescription")}
          </Typography>
        </Box>
      ) : (
        /* Recent Transactions */
        <Box>
          {recentBills.map((bill, index) => (
            <Box key={bill._id || bill.billNumber}>
              {index > 0 && <Divider />}

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns:
                    "auto minmax(0, 1fr) auto",
                  alignItems: "center",
                  gap: 1.5,
                  px: { xs: 2, sm: 3 },
                  py: 2,
                }}
              >
                {/* Bill Icon */}
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: "10px",
                    backgroundColor: "primary.light",
                    color: "primary.dark",
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  <ReceiptLongOutlinedIcon
                    fontSize="small"
                  />
                </Box>

                {/* Bill Information */}
                <Box sx={{ minWidth: 0 }}>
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

                {/* Bill Amount */}
                <Typography
                  variant="body2"
                  fontWeight={600}
                  sx={{
                    justifySelf: "end",
                    fontVariantNumeric: "tabular-nums",
                    whiteSpace: "nowrap",
                  }}
                >
                  {formatCurrency(bill.totalPaise)}
                </Typography>
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </Card>
  );
}

export default RecentSales;
