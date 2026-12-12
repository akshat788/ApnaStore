
import {
  Container,
  Card,
  Stack,
  Typography,
  Button,
} from "@mui/material";

import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";

import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import LanguageSwitcher from "../../components/common/LanguageSwitcher";

function Login() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <Container maxWidth="xs" sx={{ py: 8 }}>
      <Card sx={{ p: 4 }}>
        <Stack
          spacing={3}
          alignItems="center"
          textAlign="center"
        >
          <LanguageSwitcher />

          <StorefrontRoundedIcon
            sx={{
              fontSize: 65,
              color: "primary.main",
            }}
          />

          <Typography
            variant="h1"
            color="primary.dark"
          >
            ApnaStore
          </Typography>

          <Typography color="text.secondary">
            {t("common.tagline")}
          </Typography>

          <Typography variant="h5">
            {t("common.login")}
          </Typography>

          <Button
            variant="contained"
            fullWidth
            onClick={() => navigate("/dashboard")}
          >
            {t("common.continueToDashboard")}
          </Button>
        </Stack>
      </Card>
    </Container>
  );
}

export default Login;
