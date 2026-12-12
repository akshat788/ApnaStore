
import { createTheme } from "@mui/material/styles";

import colors from "./colors";
import typography from "./typography";
import components from "./components";

const theme = createTheme({
  palette: {
    mode: "light",

    primary: colors.primary,
    secondary: colors.secondary,

    background: colors.background,
    text: colors.text,

    success: {
      main: colors.success,
    },

    error: {
      main: colors.error,
    },

    warning: {
      main: colors.warning,
    },

    info: {
      main: colors.info,
    },

    divider: colors.border,
  },

  typography,

  shape: {
    borderRadius: 10,
  },

  spacing: 8,

  breakpoints: {
    values: {
      xs: 0,
      sm: 600,
      md: 900,
      lg: 1200,
      xl: 1536,
    },
  },

  components,
});

export default theme;
