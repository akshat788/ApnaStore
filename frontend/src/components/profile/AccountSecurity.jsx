
import { useState } from "react";

import {
  Box,
  Card,
  Stack,
  Typography,
  Button,
  Divider,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
} from "@mui/material";

import LockOutlinedIcon from
  "@mui/icons-material/LockOutlined";

import DevicesOutlinedIcon from
  "@mui/icons-material/DevicesOutlined";

import LogoutRoundedIcon from
  "@mui/icons-material/LogoutRounded";

import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";

import ChangePasswordDialog from "./ChangePasswordDialog";

import {
  selectLogoutLoading,
  selectPasswordLoading,
  selectProfileLoading,
} from "../../features/auth/authSelectors";

import {
  logoutEverywhere,
} from "../../features/auth/authThunks";

function AccountSecurity() {
  const { t } = useTranslation();
  const dispatch = useDispatch();

  const logoutLoading = useSelector(selectLogoutLoading);
  const passwordLoading = useSelector(selectPasswordLoading);
  const profileLoading = useSelector(selectProfileLoading);

  const busy =
    logoutLoading ||
    passwordLoading ||
    profileLoading;

  const [passwordOpen, setPasswordOpen] =
    useState(false);

  const [logoutOpen, setLogoutOpen] =
    useState(false);

  const [error, setError] = useState(null);

  const handleLogoutAll = async () => {
    if (busy) return;

    setError(null);

    try {
      await dispatch(
        logoutEverywhere()
      ).unwrap();

      setLogoutOpen(false);

      // ProtectedRoute redirects to login.
    } catch (error) {
      setError(
        error?.message ||
        t("profile.logoutFailed")
      );
    }
  };

  const closeLogoutDialog = () => {
    if (logoutLoading) return;

    setLogoutOpen(false);
    setError(null);
  };

  return (
    <>
      <Card
        variant="outlined"
        sx={{ p: { xs: 2, sm: 3 } }}
      >
        <Stack spacing={2.5}>
          <Box>
            <Typography
              variant="h6"
              sx={{ fontWeight: 700 }}
            >
              {t("profile.accountSecurity")}
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
            >
              {t("profile.securityDescription")}
            </Typography>
          </Box>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{
              alignItems: {
                xs: "stretch",
                sm: "center",
              },
            }}
          >
            <LockOutlinedIcon
              sx={{ color: "primary.main" }}
            />

            <Box sx={{ flex: 1 }}>
              <Typography sx={{ fontWeight: 600 }}>
                {t("profile.changePassword")}
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
              >
                {t("profile.passwordDescription")}
              </Typography>
            </Box>

            <Button
              variant="outlined"
              disabled={busy}
              onClick={() => setPasswordOpen(true)}
            >
              {t("profile.changePassword")}
            </Button>
          </Stack>

          <Divider />

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{
              alignItems: {
                xs: "stretch",
                sm: "center",
              },
            }}
          >
            <DevicesOutlinedIcon
              sx={{ color: "text.secondary" }}
            />

            <Box sx={{ flex: 1 }}>
              <Typography sx={{ fontWeight: 600 }}>
                {t("profile.logoutAll")}
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
              >
                {t("profile.logoutDescription")}
              </Typography>
            </Box>

            <Button
              variant="outlined"
              color="error"
              disabled={busy}
              startIcon={<LogoutRoundedIcon />}
              onClick={() => {
                setError(null);
                setLogoutOpen(true);
              }}
            >
              {t("profile.logoutAll")}
            </Button>
          </Stack>
        </Stack>
      </Card>

      {passwordOpen && (
        <ChangePasswordDialog
          onClose={() => setPasswordOpen(false)}
        />
      )}

      <Dialog
        open={logoutOpen}
        onClose={closeLogoutDialog}
        fullWidth
        maxWidth="xs"
        disableEscapeKeyDown={logoutLoading}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          {t("profile.logoutAll")}
        </DialogTitle>

        <DialogContent>
          <Stack spacing={2}>
            <Typography color="text.secondary">
              {t("profile.logoutConfirmation")}
            </Typography>

            {error && (
              <Alert severity="error">
                {error}
              </Alert>
            )}
          </Stack>
        </DialogContent>

        <DialogActions sx={{ p: 2.5 }}>
          <Button
            onClick={closeLogoutDialog}
            disabled={logoutLoading}
          >
            {t("common.cancel")}
          </Button>

          <Button
            variant="contained"
            color="error"
            disabled={busy}
            onClick={handleLogoutAll}
            startIcon={
              logoutLoading ? (
                <CircularProgress
                  size={18}
                  color="inherit"
                />
              ) : (
                <LogoutRoundedIcon />
              )
            }
          >
            {logoutLoading
              ? t("profile.loggingOut")
              : t("profile.logoutAll")}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default AccountSecurity;
