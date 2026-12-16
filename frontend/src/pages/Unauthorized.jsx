
import {
  Box,
  Stack,
  Typography,
  Button,
} from "@mui/material";

import GppBadOutlinedIcon from
  "@mui/icons-material/GppBadOutlined";

import HomeRoundedIcon from
  "@mui/icons-material/HomeRounded";

import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

function Unauthorized() {
  const navigate = useNavigate();
  const { i18n } = useTranslation();

  const hi =
    i18n.resolvedLanguage?.startsWith("hi");

  return (
    <Box
      sx={{
        minHeight: "60vh",
        display: "grid",
        placeItems: "center",
        p: 3,
      }}
    >
      <Stack
        spacing={2.5}
        sx={{
          maxWidth: 420,
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <Box
          sx={{
            width: 88,
            height: 88,
            borderRadius: "50%",
            backgroundColor: "action.hover",
            display: "grid",
            placeItems: "center",
          }}
        >
          <GppBadOutlinedIcon
            sx={{
              fontSize: 46,
              color: "warning.main",
            }}
          />
        </Box>

        <Typography
          sx={{
            fontSize: "2.5rem",
            fontWeight: 700,
            color: "text.secondary",
          }}
        >
          403
        </Typography>

        <Typography
          variant="h5"
          sx={{ fontWeight: 700 }}
        >
          {hi
            ? "प्रवेश की अनुमति नहीं है"
            : "Access restricted"}
        </Typography>

        <Typography color="text.secondary">
          {hi
            ? "आपके पास इस सुविधा का उपयोग करने की अनुमति नहीं है। दुकान के मालिक से संपर्क करें।"
            : "You don't have permission to access this feature. Contact your store owner if you need access."}
        </Typography>

        <Button
          variant="contained"
          startIcon={<HomeRoundedIcon />}
          onClick={() =>
            navigate("/dashboard", {
              replace: true,
            })
          }
          sx={{
            mt: 1,
            minHeight: 44,
            boxShadow: "none",
          }}
        >
          {hi
            ? "डैशबोर्ड पर जाएँ"
            : "Back to dashboard"}
        </Button>
      </Stack>
    </Box>
  );
}

export default Unauthorized;
