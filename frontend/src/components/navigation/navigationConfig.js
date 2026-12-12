
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import WarehouseRoundedIcon from "@mui/icons-material/WarehouseRounded";
import BarChartRoundedIcon from "@mui/icons-material/BarChartRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import AccountBalanceWalletRoundedIcon from "@mui/icons-material/AccountBalanceWalletRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";

export const navigationItems = [
  {
    id: "dashboard",
    path: "/dashboard",
    label: "navigation.dashboard",
    icon: DashboardRoundedIcon,
  },
  {
    id: "billing",
    path: "/billing",
    label: "navigation.billing",
    icon: ReceiptLongRoundedIcon,
  },
  {
    id: "products",
    path: "/products",
    label: "navigation.products",
    icon: Inventory2RoundedIcon,
  },
  {
    id: "inventory",
    path: "/inventory",
    label: "navigation.inventory",
    icon: WarehouseRoundedIcon,
  },
  {
    id: "sales",
    path: "/sales",
    label: "navigation.sales",
    icon: BarChartRoundedIcon,
  },
  {
    id: "customers",
    path: "/customers",
    label: "navigation.customers",
    icon: MenuBookRoundedIcon,
  },
  {
    id: "expenses",
    path: "/expenses",
    label: "navigation.expenses",
    icon: AccountBalanceWalletRoundedIcon,
  },
  {
    id: "settings",
    path: "/settings",
    label: "navigation.settings",
    icon: SettingsRoundedIcon,
  },
];

export const SIDEBAR_WIDTH = 250;
export const COMPACT_SIDEBAR_WIDTH = 76;
export const HEADER_HEIGHT = 68;
