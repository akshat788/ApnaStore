
import {
  Box,
  Container,
  Typography,
  Button,
  Card,
  CardContent,
  TextField,
  Stack,
  Chip,
  Divider,
} from "@mui/material";

import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";

function App() {
  return (
    <Container maxWidth="sm">
      <Box sx={{ py: 5 }}>
        <Stack spacing={3}>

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
              ApnaStore
            </Typography>

            <Typography color="text.secondary">
              Smart Billing. Simple Management.
            </Typography>

            <Typography sx={{ mt: 1 }}>
              अपना स्टोर, आसान बिलिंग
            </Typography>
          </Box>

          {/* Test Card */}
          <Card>
            <CardContent>
              <Stack spacing={2}>
                <Typography variant="h5">
                  Welcome to ApnaStore
                </Typography>

                <Typography color="text.secondary">
                  Your smart store management companion.
                </Typography>

                <Chip
                  label="Theme configured"
                  color="success"
                  sx={{ alignSelf: "flex-start" }}
                />

                <Divider />

                <TextField
                  label="Product Name"
                  placeholder="Search products..."
                  fullWidth
                />

                <TextField
                  label="Selling Price (₹)"
                  type="number"
                  fullWidth
                />

                <Button
                  variant="contained"
                  startIcon={<ReceiptLongRoundedIcon />}
                  fullWidth
                >
                  Generate Bill
                </Button>

                <Button
                  variant="outlined"
                  startIcon={<AddRoundedIcon />}
                  fullWidth
                >
                  Add Product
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

        </Stack>
      </Box>
    </Container>
  );
}

export default App;
