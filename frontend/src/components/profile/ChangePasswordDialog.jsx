
import { useState } from "react";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
  Typography,
  Alert,
  Button,
  CircularProgress,
} from "@mui/material";

import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";

import PasswordField from "../common/PasswordField";

import {
  selectPasswordLoading,
} from "../../features/auth/authSelectors";

import {
  changeUserPassword,
} from "../../features/auth/authThunks";

import {
  validatePasswordChange,
} from "../../utils/profileValidation";

const initialForm = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

function ChangePasswordDialog({ onClose }) {
  const { t } = useTranslation();
  const dispatch = useDispatch();

  const loading = useSelector(
    selectPasswordLoading
  );

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState(null);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: undefined,
    }));

    setApiError(null);
  };

  const handleClose = () => {
    if (loading) return;

    setForm(initialForm);
    setErrors({});
    setApiError(null);

    onClose();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    const validationErrors =
      validatePasswordChange(form);

    setErrors(validationErrors);
    setApiError(null);

    if (
      Object.keys(validationErrors).length > 0
    ) {
      return;
    }

    try {
      await dispatch(
        changeUserPassword({
          currentPassword: form.currentPassword,
          newPassword: form.newPassword,
        })
      ).unwrap();

      setForm(initialForm);
      onClose();

      // Existing authentication route guards
      // automatically redirect to login.
    } catch (error) {
      setApiError(
        error?.message ||
        t("profile.passwordChangeFailed")
      );
    }
  };

  return (
    <Dialog
      open
      onClose={handleClose}
      fullWidth
      maxWidth="xs"
      disableEscapeKeyDown={loading}
    >
      <DialogTitle sx={{ fontWeight: 700 }}>
        {t("profile.changePassword")}
      </DialogTitle>

      <DialogContent>
        <Stack
          id="change-password-form"
          component="form"
          noValidate
          onSubmit={handleSubmit}
          spacing={2.5}
          sx={{ pt: 1 }}
        >
          <Typography
            variant="body2"
            color="text.secondary"
          >
            {t("profile.passwordDescription")}
          </Typography>

          <Alert severity="warning">
            {t("profile.passwordSessionWarning")}
          </Alert>

          {apiError && (
            <Alert severity="error">
              {apiError}
            </Alert>
          )}

          {[
            "currentPassword",
            "newPassword",
            "confirmPassword",
          ].map((field) => (
            <PasswordField
              key={field}
              required
              name={field}
              label={t(`profile.${field}`)}
              value={form[field]}
              onChange={handleChange}
              disabled={loading}
              autoComplete={
                field === "currentPassword"
                  ? "current-password"
                  : "new-password"
              }
              error={Boolean(errors[field])}
              helperText={
                errors[field]
                  ? t(`profile.${errors[field]}`)
                  : field === "newPassword"
                    ? t("profile.passwordHint")
                    : undefined
              }
              showPasswordLabel={
                t("profile.showPassword")
              }
              hidePasswordLabel={
                t("profile.hidePassword")
              }
            />
          ))}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ p: 2.5 }}>
        <Button
          onClick={handleClose}
          disabled={loading}
        >
          {t("common.cancel")}
        </Button>

        <Button
          type="submit"
          form="change-password-form"
          variant="contained"
          disabled={loading}
          startIcon={
            loading ? (
              <CircularProgress
                size={18}
                color="inherit"
              />
            ) : undefined
          }
        >
          {loading
            ? t("profile.changingPassword")
            : t("profile.changePassword")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default ChangePasswordDialog;
