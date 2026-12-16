import {
  Container,
  Stack,
  Typography,
  Button,
} from "@mui/material";

import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

function NotFound() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <Container maxWidth="sm" sx={{ py: 10 }}>
      <Stack spacing={3} sx={{ alignItems: "center" }}>
        <Typography
          sx={{
            fontSize: 100,
            fontWeight: 700,
            color: "primary.main",
          }}
        >
          404
        </Typography>

        <Typography variant="h4">
          {t("common.pageNotFound")}
        </Typography>

        <Button
          variant="contained"
          onClick={() => navigate("/dashboard")}
        >
          {t("common.goHome")}
        </Button>
      </Stack>
    </Container>
  );
}

export default NotFound;
