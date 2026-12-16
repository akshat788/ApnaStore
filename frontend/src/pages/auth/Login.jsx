
import { useEffect, useState } from "react";

import {
  Box,
  Stack,
  Typography,
  TextField,
  Button,
  Alert,
  CircularProgress,
  InputAdornment,
} from "@mui/material";

import StorefrontRoundedIcon from
  "@mui/icons-material/StorefrontRounded";

import PersonOutlineRoundedIcon from
  "@mui/icons-material/PersonOutlineRounded";

import CheckCircleOutlineRoundedIcon from
  "@mui/icons-material/CheckCircleOutlineRounded";

import ArrowForwardRoundedIcon from
  "@mui/icons-material/ArrowForwardRounded";

import {
  useDispatch,
  useSelector,
} from "react-redux";

import { useNavigate } from "react-router-dom";

import { useTranslation } from "react-i18next";

import LanguageSwitcher from
  "../../components/common/LanguageSwitcher";

import PasswordField from
  "../../components/common/PasswordField";

import {
  loginUser,
} from "../../features/auth/authThunks";

import {
  clearError,
} from "../../features/auth/authSlice";

import {
  selectIsAuthenticated,
  selectIsInitialized,
  selectAuthLoading,
  selectAuthError,
} from "../../features/auth/authSelectors";

import loginTranslations from "./loginTranslations";

function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { i18n } = useTranslation();

  const language =
    i18n.resolvedLanguage?.startsWith("hi")
      ? "hi"
      : "en";

  const t = loginTranslations[language];

  const isAuthenticated = useSelector(
    selectIsAuthenticated
  );

  const isInitialized = useSelector(
    selectIsInitialized
  );

  const loading = useSelector(
    selectAuthLoading
  );

  const authError = useSelector(
    selectAuthError
  );

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isAuthenticated && isInitialized) {
      navigate("/dashboard", {
        replace: true,
      });
    }
  }, [
    isAuthenticated,
    isInitialized,
    navigate,
  ]);

  const validateForm = () => {
    const nextErrors = {};

    const normalizedUsername =
      username.trim().toLowerCase();

    if (!normalizedUsername) {
      nextErrors.username = "usernameRequired";
    } else if (
      !/^[a-z0-9._-]{3,30}$/.test(
        normalizedUsername
      )
    ) {
      nextErrors.username = "usernameInvalid";
    }

    if (!password) {
      nextErrors.password = "passwordRequired";
    } else if (
      new TextEncoder().encode(password).length > 72
    ) {
      nextErrors.password = "passwordTooLong";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading || !isInitialized) return;

    dispatch(clearError());

    if (!validateForm()) return;

    const result = await dispatch(
      loginUser({
        username: username.trim().toLowerCase(),
        password,
      })
    );

    if (loginUser.fulfilled.match(result)) {
      setPassword("");
    }
  };

  const handleUsernameChange = (event) => {
    setUsername(event.target.value);

    setErrors((previous) => ({
      ...previous,
      username: undefined,
    }));

    if (authError) {
      dispatch(clearError());
    }
  };

  const handlePasswordChange = (event) => {
    setPassword(event.target.value);

    setErrors((previous) => ({
      ...previous,
      password: undefined,
    }));

    if (authError) {
      dispatch(clearError());
    }
  };

  const getErrorMessage = () => {
    if (!authError) return null;

    if (authError.isNetworkError) {
      return t.networkError;
    }

    if (authError.statusCode === 401) {
      return authError.message?.includes(
        "session has expired"
      )
        ? t.sessionExpired
        : t.invalidCredentials;
    }

    if (authError.statusCode === 403) {
      return t.accessDenied;
    }

    if (authError.statusCode === 429) {
      return t.rateLimit;
    }

    return t.unexpectedError;
  };

  if (!isInitialized) {
    return (
      <Box
        role="status"
        sx={{
          minHeight: "100dvh",
          display: "grid",
          placeItems: "center",
          backgroundColor: "background.default",
        }}
      >
        <Stack
          spacing={2}
          sx={{ alignItems: "center" }}
        >
          <CircularProgress size={32} />

          <Typography color="text.secondary">
            {t.restoringSession}
          </Typography>
        </Stack>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: "100dvh",
        display: "grid",

        gridTemplateColumns: {
          xs: "1fr",
          md: "minmax(320px, 42%) 1fr",
        },

        backgroundColor: "background.paper",
      }}
    >
      {/* Desktop brand panel */}
      <Box
        sx={{
          display: {
            xs: "none",
            md: "flex",
          },

          flexDirection: "column",
          justifyContent: "space-between",

          position: "relative",
          overflow: "hidden",

          p: {
            md: 4,
            lg: 6,
          },

          backgroundColor: "#07583D",
          color: "#FFFFFF",

          "&::before": {
            content: '""',
            position: "absolute",
            width: 420,
            height: 420,
            borderRadius: "50%",
            backgroundColor: "rgba(255,255,255,0.035)",
            bottom: -200,
            left: -160,
            pointerEvents: "none",
          },

          "&::after": {
            content: '""',
            position: "absolute",
            width: 350,
            height: 350,
            borderRadius: "50%",
            backgroundColor: "rgba(255,255,255,0.035)",
            top: -170,
            right: -130,
            pointerEvents: "none",
          },
        }}
      >
        {/* Brand logo */}
        <Stack
          direction="row"
          spacing={1.5}
          sx={{
            alignItems: "center",
            position: "relative",
            zIndex: 1,
          }}
        >
          <Box
            sx={{
              width: 46,
              height: 46,
              borderRadius: 2.5,
              backgroundColor: "primary.main",
              display: "grid",
              placeItems: "center",
            }}
          >
            <StorefrontRoundedIcon
              sx={{ fontSize: 28 }}
            />
          </Box>

          <Typography
            sx={{
              fontSize: "1.5rem",
              fontWeight: 700,
              letterSpacing: "-0.03em",
            }}
          >
            ApnaStore
          </Typography>
        </Stack>

        {/* Brand message */}
        <Box
          sx={{
            position: "relative",
            zIndex: 1,
            py: 5,
            maxWidth: 460,
          }}
        >
          <Typography
            component="h2"
            sx={{
              fontSize: {
                md: "2.5rem",
                lg: "3.5rem",
              },
              fontWeight: 700,
              lineHeight: 1.2,
              letterSpacing: "-0.04em",
              mb: 2,
            }}
          >
            {t.brandHeading}
          </Typography>

          <Typography
            sx={{
              color: "rgba(255,255,255,0.78)",
              fontSize: "1rem",
              lineHeight: 1.8,
              maxWidth: 350,
            }}
          >
            {t.brandDescription}
          </Typography>

          <Stack spacing={2.5} sx={{ mt: 5 }}>
            {[
              t.smartBilling,
              t.inventory,
              t.khata,
            ].map((feature) => (
              <Stack
                key={feature}
                direction="row"
                spacing={1.5}
                sx={{ alignItems: "center" }}
              >
                <CheckCircleOutlineRoundedIcon
                  sx={{
                    color: "#A7F3D0",
                    fontSize: 23,
                  }}
                />

                <Typography
                  sx={{
                    fontSize: "0.95rem",
                    fontWeight: 500,
                  }}
                >
                  {feature}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Box>

        <Typography
          variant="caption"
          sx={{
            color: "rgba(255,255,255,0.65)",
            position: "relative",
            zIndex: 1,
          }}
        >
          {t.brandFooter}
        </Typography>
      </Box>

      {/* Login section */}
      <Box
        sx={{
          minHeight: "100dvh",
          minWidth: 0,
          display: "flex",
          flexDirection: "column",

          px: {
            xs: 3,
            sm: 6,
            lg: 8,
          },

          py: {
            xs: 2.5,
            sm: 4,
          },
        }}
      >
        {/* Language selector */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <LanguageSwitcher />
        </Box>

        {/* Centered login form */}
        <Box
          sx={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            py: 5,
          }}
        >
          <Box
            sx={{
              width: "100%",
              maxWidth: 420,
            }}
          >
            {/* Mobile brand */}
            <Stack
              spacing={1.5}
              sx={{
                display: {
                  xs: "flex",
                  md: "none",
                },

                alignItems: "center",
                mb: 5,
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
                sx={{
                  fontSize: "1.65rem",
                  fontWeight: 700,
                  color: "primary.dark",
                }}
              >
                ApnaStore
              </Typography>
            </Stack>

            {/* Form heading */}
            <Typography
              component="h1"
              sx={{
                fontSize: {
                  xs: "1.8rem",
                  sm: "2.1rem",
                },

                fontWeight: 700,
                letterSpacing: "-0.035em",
                lineHeight: 1.3,
                mb: 1,
              }}
            >
              {t.welcome}
            </Typography>

            <Typography
              color="text.secondary"
              sx={{ mb: 4 }}
            >
              {t.subtitle}
            </Typography>

            {authError && (
              <Alert
                severity="error"
                onClose={() => dispatch(clearError())}
                sx={{
                  mb: 3,
                  borderRadius: 2,
                }}
              >
                {getErrorMessage()}
              </Alert>
            )}

            {/* Login form */}
            <Box
              component="form"
              onSubmit={handleSubmit}
              noValidate
            >
              <Stack spacing={2.5}>
                <Box>
                  <Typography
                    component="label"
                    htmlFor="login-username"
                    variant="body2"
                    sx={{
                      display: "block",
                      fontWeight: 600,
                      mb: 1,
                    }}
                  >
                    {t.username}
                  </Typography>

                  <TextField
                    id="login-username"
                    name="username"
                    fullWidth
                    required
                    value={username}
                    onChange={handleUsernameChange}
                    placeholder={t.usernamePlaceholder}
                    autoComplete="username"
                    disabled={loading}
                    error={Boolean(errors.username)}
                    helperText={
                      errors.username
                        ? t[errors.username]
                        : undefined
                    }
                    slotProps={{
                      htmlInput: {
                        maxLength: 30,
                        autoCapitalize: "none",
                        spellCheck: false,
                      },

                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <PersonOutlineRoundedIcon
                              sx={{
                                fontSize: 21,
                                color: "text.secondary",
                              }}
                            />
                          </InputAdornment>
                        ),
                      },
                    }}
                  />
                </Box>

                <Box>
                  <Typography
                    component="label"
                    htmlFor="login-password"
                    variant="body2"
                    sx={{
                      display: "block",
                      fontWeight: 600,
                      mb: 1,
                    }}
                  >
                    {t.password}
                  </Typography>

                  <PasswordField
                    id="login-password"
                    name="password"
                    required
                    value={password}
                    onChange={handlePasswordChange}
                    placeholder={t.passwordPlaceholder}
                    autoComplete="current-password"
                    disabled={loading}
                    error={Boolean(errors.password)}
                    helperText={
                      errors.password
                        ? t[errors.password]
                        : undefined
                    }
                    showPasswordLabel={t.showPassword}
                    hidePasswordLabel={t.hidePassword}
                  />
                </Box>

                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  disabled={loading}
                  aria-busy={loading}
                  endIcon={
                    loading ? null : (
                      <ArrowForwardRoundedIcon />
                    )
                  }
                  sx={{
                    minHeight: 52,
                    borderRadius: 2.5,
                    fontWeight: 600,
                    fontSize: "0.95rem",
                    backgroundColor: "primary.dark",
                    boxShadow: "none",

                    "&:hover": {
                      backgroundColor: "#007F51",
                      boxShadow: "none",
                    },
                  }}
                >
                  {loading ? (
                    <Stack
                      direction="row"
                      spacing={1.5}
                      sx={{ alignItems: "center" }}
                    >
                      <CircularProgress
                        size={19}
                        color="inherit"
                      />

                      <span>{t.signingIn}</span>
                    </Stack>
                  ) : (
                    t.signIn
                  )}
                </Button>
              </Stack>
            </Box>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                mt: 3,
                textAlign: "center",
                fontSize: "0.8rem",
              }}
            >
              {t.help}
            </Typography>
          </Box>
        </Box>

        {/* Footer */}
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ textAlign: "center" }}
        >
          ApnaStore · {t.footer}
        </Typography>
      </Box>
    </Box>
  );
}

export default Login;
