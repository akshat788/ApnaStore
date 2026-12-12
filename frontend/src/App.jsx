import ReduxTest from "./components/common/ReduxTest";
import {
  Box,
  Container,
  Typography,
  Button,
  Card,
  CardContent,
  TextField,
  Stack,
  Divider,
} from "@mui/material";

import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";

import { useTranslation } from "react-i18next";

import LanguageSwitcher from "./components/common/LanguageSwitcher";

function App() {
  const { t } = useTranslation();

  return (
    <Container maxWidth="sm">
      <Box sx={{ py: 4 }}>
        <Stack spacing={3}>

          {/* Language Switcher */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
            }}
          >
            <LanguageSwitcher />
          </Box>

          {/* Brand Header */}
          <Box sx={{ textAlign: "center" }}>
            <StorefrontRoundedIcon
              sx={{
                fontSize: 60,
                color: "primary.main",
              }}
            />

            <Typography
              variant="h1"
              color="primary.dark"
              sx={{ mt: 1 }}
            >
              {t("common.appName")}
            </Typography>

            <Typography color="text.secondary">
              {t("common.tagline")}
            </Typography>
          </Box>

          {/* Test Card */}
          <Card>
            <CardContent>
              <Stack spacing={2}>

                <Typography variant="h5">
                  {t("common.welcome")}
                </Typography>

                <Typography color="text.secondary">
                  {t("common.description")}
                </Typography>

                <Divider />

                <TextField
                  label={t("products.productName")}
                  placeholder={t("billing.searchProducts")}
                  fullWidth
                />

                <TextField
                  label={`${t("products.sellingPrice")} (₹)`}
                  type="number"
                  fullWidth
                />

                <Button
                  variant="contained"
                  startIcon={<ReceiptLongRoundedIcon />}
                  fullWidth
                >
                  {t("billing.generateBill")}
                </Button>

                <Button
                  variant="outlined"
                  startIcon={<AddRoundedIcon />}
                  fullWidth
                >
                  {t("products.addProduct")}
                </Button>

              </Stack>
            </CardContent>
          </Card>

          {/* Footer */}
          <Typography
            variant="caption"
            color="text.secondary"
            textAlign="center"
          >
            ApnaStore © {new Date().getFullYear()}
          </Typography>
          <ReduxTest />
        </Stack>
      </Box>
    </Container>
  );
}

export default App;
