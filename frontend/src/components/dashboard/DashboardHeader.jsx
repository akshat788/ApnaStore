
import {
  Box,
  Stack,
  Typography,
  Button,
} from "@mui/material";

import AddRoundedIcon from "@mui/icons-material/AddRounded";
import CalendarTodayRoundedIcon from "@mui/icons-material/CalendarTodayRounded";

import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

function DashboardHeader() {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const locale =
    i18n.resolvedLanguage === "hi"
      ? "hi-IN"
      : "en-IN";

  const today = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date());

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: {
          xs: "column",
          sm: "row",
        },
        alignItems: {
          xs: "flex-start",
          sm: "center",
        },
        justifyContent: "space-between",
        gap: 2,
        width: "100%",
      }}
    >
      {/* Dashboard Heading */}
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography
          component="h1"
          sx={{
            fontSize: {
              xs: "1.5rem",
              sm: "1.75rem",
              lg: "2rem",
            },
            fontWeight: 700,
            letterSpacing: "-0.035em",
            lineHeight: 1.3,
            color: "text.primary",
          }}
        >
          {t("dashboard.storeOverview", {
            defaultValue: "Store overview",
          })}
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mt: 0.75 }}
        >
          {t("dashboard.overviewDescription", {
            defaultValue:
              "Manage your business, effortlessly.",
          })}
        </Typography>

        {/* Current Date */}
        <Stack
          direction="row"
          alignItems="center"
          spacing={0.8}
          sx={{ mt: 1.5 }}
        >
          <CalendarTodayRoundedIcon
            sx={{
              fontSize: 15,
              color: "text.secondary",
            }}
          />

          <Typography
            variant="caption"
            color="text.secondary"
          >
            {today}
          </Typography>
        </Stack>
      </Box>

      {/* New Bill Button */}
      <Button
        variant="contained"
        startIcon={<AddRoundedIcon />}
        onClick={() => navigate("/billing")}
        sx={{
          width: {
            xs: "100%",
            sm: "auto",
          },
          minWidth: {
            sm: 135,
          },
          height: 44,
          minHeight: 44,
          maxHeight: 44,
          flex: "0 0 auto",
          alignSelf: {
            xs: "stretch",
            sm: "center",
          },
          px: 2.5,
          py: 0,
          borderRadius: "10px",
          fontSize: "0.875rem",
          fontWeight: 600,
          whiteSpace: "nowrap",
          backgroundColor: "primary.dark",
          boxShadow: "none",

          "&:hover": {
            backgroundColor: "secondary.dark",
            boxShadow: "none",
          },
        }}
      >
        {t("billing.newBill")}
      </Button>
    </Box>
  );
}

export default DashboardHeader;
