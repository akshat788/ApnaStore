
import {
  Box,
  Stack,
  Typography,
  Card,
  CardActionArea,
} from "@mui/material";

import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import WarehouseOutlinedIcon from "@mui/icons-material/WarehouseOutlined";
import MenuBookOutlinedIcon from "@mui/icons-material/MenuBookOutlined";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";

import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

const actions = [
  {
    id: "products",
    label: "dashboard.manageProducts",
    path: "/products",
    icon: Inventory2OutlinedIcon,
  },
  {
    id: "inventory",
    label: "dashboard.manageInventory",
    path: "/inventory",
    icon: WarehouseOutlinedIcon,
  },
  {
    id: "customers",
    label: "dashboard.customerKhata",
    path: "/customers",
    icon: MenuBookOutlinedIcon,
  },
  {
    id: "expenses",
    label: "dashboard.manageExpenses",
    path: "/expenses",
    icon: AccountBalanceWalletOutlinedIcon,
  },
];

function QuickActions() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <Stack spacing={2}>
      <Typography
        component="h2"
        variant="h6"
        fontWeight={600}
      >
        {t("dashboard.quickActions")}
      </Typography>

      <Box
        sx={{
          display: "grid",

          gridTemplateColumns: {
            xs: "repeat(2, minmax(0, 1fr))",
            sm: "repeat(4, minmax(0, 1fr))",
          },

          gap: { xs: 1.5, sm: 2 },
        }}
      >
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <Card
              key={action.id}
              variant="outlined"
              sx={{
                borderRadius: 3,
                boxShadow: "none",
                transition:
                  "border-color 180ms ease, background-color 180ms ease",

                "&:hover": {
                  borderColor: "primary.main",
                },
              }}
            >
              <CardActionArea
                onClick={() => navigate(action.path)}
                sx={{
                  height: "100%",
                  p: { xs: 2, sm: 2.5 },
                }}
              >
                <Stack
                  spacing={1.5}
                  alignItems="center"
                  textAlign="center"
                >
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: 2.5,
                      backgroundColor: "primary.light",
                      color: "primary.dark",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <Icon sx={{ fontSize: 23 }} />
                  </Box>

                  <Typography
                    variant="body2"
                    fontWeight={500}
                    sx={{
                      fontSize: {
                        xs: "0.8rem",
                        sm: "0.875rem",
                      },
                    }}
                  >
                    {t(action.label)}
                  </Typography>
                </Stack>
              </CardActionArea>
            </Card>
          );
        })}
      </Box>
    </Stack>
  );
}

export default QuickActions;
