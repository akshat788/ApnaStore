
import {
  Box,
  Stack,
  Typography,
  CircularProgress,
} from "@mui/material";

import StorefrontRoundedIcon from
  "@mui/icons-material/StorefrontRounded";

import { useTranslation } from "react-i18next";

function SessionLoader() {
  const { i18n } = useTranslation();

  const isHindi =
    i18n.resolvedLanguage?.startsWith("hi");

  return (
    <Box
      role="status"
      aria-live="polite"
      sx={{
        minHeight: "100dvh",
        display: "grid",
        placeItems: "center",
        backgroundColor: "background.default",
        p: 3,
      }}
    >
      <Stack
        spacing={2}
        sx={{
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <Box
          sx={{
            width: 64,
            height: 64,
            borderRadius: 3.5,
            backgroundColor: "primary.main",
            color: "#FFFFFF",
            display: "grid",
            placeItems: "center",
          }}
        >
          <StorefrontRoundedIcon
            sx={{ fontSize: 36 }}
          />
        </Box>

        <Typography
          variant="h5"
          sx={{
            fontWeight: 700,
            color: "primary.dark",
          }}
        >
          ApnaStore
        </Typography>

        <CircularProgress
          size={26}
          thickness={4}
        />

        <Typography
          variant="body2"
          color="text.secondary"
        >
          {isHindi
            ? "आपका सत्र सत्यापित हो रहा है..."
            : "Verifying your session..."}
        </Typography>
      </Stack>
    </Box>
  );
}

export default SessionLoader;
