
import { useState } from "react";

import {
  Box,
  Card,
  Stack,
  Typography,
  TextField,
  MenuItem,
  Button,
  Alert,
  CircularProgress,
} from "@mui/material";

import SaveOutlinedIcon from
  "@mui/icons-material/SaveOutlined";

import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";

import {
  selectCurrentUser,
  selectProfileLoading,
  selectPasswordLoading,
  selectLogoutLoading,
} from "../../features/auth/authSelectors";

import {
  updateUserProfile,
} from "../../features/auth/authThunks";

import {
  normalizeProfile,
  validateProfile,
  getProfileChanges,
} from "../../utils/profileValidation";

function PersonalInformation() {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();

  const user = useSelector(selectCurrentUser);
  const loading = useSelector(selectProfileLoading);
  const passwordLoading = useSelector(selectPasswordLoading);
  const logoutLoading = useSelector(selectLogoutLoading);

  const busy = loading || passwordLoading || logoutLoading;

  const [form, setForm] = useState(
    () => normalizeProfile(user)
  );

  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState(null);

  const changes = getProfileChanges(user, form);
  const isDirty = Object.keys(changes).length > 0;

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

    setFeedback(null);
  };

  const handleReset = () => {
    setForm(normalizeProfile(user));
    setErrors({});
    setFeedback(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (busy || !isDirty) return;

    const validationErrors =
      validateProfile(form);

    setErrors(validationErrors);
    setFeedback(null);

    if (
      Object.keys(validationErrors).length > 0
    ) {
      return;
    }

    try {
      const result = await dispatch(
        updateUserProfile(changes)
      ).unwrap();

      const updatedUser =
        result?.user || result;

      setForm(
        normalizeProfile({
          ...user,
          ...updatedUser,
        })
      );

      if (changes.preferredLanguage) {
        await i18n.changeLanguage(
          changes.preferredLanguage
        );
      }

      setFeedback({
        severity: "success",
        key: "profileSaved",
      });
    } catch (error) {
      setFeedback({
        severity: "error",
        message: error?.message,
        key: "saveFailed",
      });
    }
  };

  const helperText = (field) =>
    errors[field]
      ? t(`profile.${errors[field]}`)
      : undefined;

  return (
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
            {t("profile.personalInformation")}
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
          >
            {t("profile.personalDescription")}
          </Typography>
        </Box>

        {feedback && (
          <Alert
            severity={feedback.severity}
            onClose={() => setFeedback(null)}
          >
            {feedback.message ||
              t(`profile.${feedback.key}`)}
          </Alert>
        )}

        <Box
          component="form"
          noValidate
          onSubmit={handleSubmit}
        >
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, minmax(0, 1fr))",
              },
              gap: 2.5,
            }}
          >
            <TextField
              fullWidth
              required
              name="name"
              label={t("profile.fullName")}
              value={form.name}
              onChange={handleChange}
              disabled={busy}
              error={Boolean(errors.name)}
              helperText={helperText("name")}
              autoComplete="name"
            />

            <TextField
              fullWidth
              label={t("profile.username")}
              value={user?.username || ""}
              slotProps={{
                input: { readOnly: true },
              }}
              helperText={t("profile.usernameHint")}
            />

            <TextField
              fullWidth
              name="email"
              type="email"
              label={t("profile.email")}
              value={form.email}
              onChange={handleChange}
              disabled={busy}
              error={Boolean(errors.email)}
              helperText={helperText("email")}
              autoComplete="email"
            />

            <TextField
              fullWidth
              name="phone"
              type="tel"
              label={t("profile.phone")}
              value={form.phone}
              onChange={handleChange}
              disabled={busy}
              error={Boolean(errors.phone)}
              helperText={helperText("phone")}
              autoComplete="tel"
            />

            <TextField
              fullWidth
              select
              name="preferredLanguage"
              label={t("profile.preferredLanguage")}
              value={form.preferredLanguage}
              onChange={handleChange}
              disabled={busy}
              error={Boolean(errors.preferredLanguage)}
              helperText={
                helperText("preferredLanguage") ||
                t("profile.languageHint")
              }
            >
              <MenuItem value="en">
                English
              </MenuItem>

              <MenuItem value="hi">
                हिंदी
              </MenuItem>
            </TextField>
          </Box>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.5}
            sx={{
              mt: 3,
              justifyContent: "flex-end",
            }}
          >
            <Button
              variant="outlined"
              onClick={handleReset}
              disabled={busy || !isDirty}
            >
              {t("profile.discardChanges")}
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={busy || !isDirty}
              startIcon={
                loading ? (
                  <CircularProgress
                    size={18}
                    color="inherit"
                  />
                ) : (
                  <SaveOutlinedIcon />
                )
              }
              sx={{ minHeight: 44 }}
            >
              {loading
                ? t("profile.saving")
                : t("profile.saveChanges")}
            </Button>
          </Stack>
        </Box>
      </Stack>
    </Card>
  );
}

export default PersonalInformation;
