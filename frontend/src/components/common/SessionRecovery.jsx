
import {
  Box,
  Paper,
  Stack,
  Typography,
  Button,
} from "@mui/material";

import CloudOffRoundedIcon from
  "@mui/icons-material/CloudOffRounded";

import RefreshRoundedIcon from
  "@mui/icons-material/RefreshRounded";

import {
  useDispatch,
  useSelector,
} from "react-redux";

import { useTranslation } from "react-i18next";

import {
  restoreSession,
  logoutUser,
} from "../../features/auth/authThunks";

import {
  selectAuthInitializing,
} from "../../features/auth/authSelectors";

function SessionRecovery() {
  const dispatch = useDispatch();

  const { i18n } = useTranslation();

  const isHindi =
    i18n.resolvedLanguage?.startsWith("hi");

  const initializing = useSelector(
    selectAuthInitializing
  );

  return (
    <Box
      sx={{
        minHeight: "100dvh",
        display: "grid",
        placeItems: "center",
        backgroundColor: "background.default",
        p: 3,
      }}
    >
      <Paper
        variant="outlined"
        sx={{
          width: "100%",
          maxWidth: 420,
          p: { xs: 3, sm: 4 },
          borderRadius: 3,
        }}
      >
        <Stack
          spacing={2.5}
          sx={{
            alignItems: "center",
            textAlign: "center",
          }}
        >
          <Box
            sx={{
              width: 72,
              height: 72,
              borderRadius: "50%",
              backgroundColor: "action.hover",
              display: "grid",
              placeItems: "center",
            }}
          >
            <CloudOffRoundedIcon
              sx={{
                fontSize: 36,
                color: "text.secondary",
              }}
            />
          </Box>

          <Typography
            variant="h5"
            sx={{ fontWeight: 700 }}
          >
            {isHindi
              ? "कनेक्शन उपलब्ध नहीं है"
              : "Unable to connect"}
          </Typography>

          <Typography color="text.secondary">
            {isHindi
              ? "आपका सत्र अभी सत्यापित नहीं हो पाया है। कृपया दोबारा प्रयास करें।"
              : "We couldn't verify your session. Please check your connection and try again."}
          </Typography>

          <Button
            variant="contained"
            fullWidth
            disabled={initializing}
            startIcon={<RefreshRoundedIcon />}
            onClick={() =>
              dispatch(restoreSession())
            }
            sx={{
              minHeight: 46,
              boxShadow: "none",
            }}
          >
            {isHindi
              ? "दोबारा प्रयास करें"
              : "Try again"}
          </Button>

          <Button
            variant="text"
            fullWidth
            color="inherit"
            disabled={initializing}
            onClick={() =>
              dispatch(logoutUser())
            }
          >
            {isHindi
              ? "लॉगिन पर वापस जाएँ"
              : "Return to login"}
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
}

export default SessionRecovery;
