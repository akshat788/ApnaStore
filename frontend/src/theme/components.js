
import colors from "./colors";

const components = {
  MuiButton: {
    defaultProps: {
      disableElevation: true,
    },

    styleOverrides: {
      root: {
        borderRadius: 10,
        padding: "10px 20px",
        minHeight: 44,
        textTransform: "none",
        fontWeight: 600,
      },

      containedPrimary: {
        backgroundColor: colors.primary.main,

        "&:hover": {
          backgroundColor: colors.primary.dark,
        },
      },

      outlinedPrimary: {
        borderColor: colors.primary.main,
        color: colors.primary.dark,

        "&:hover": {
          backgroundColor: colors.primary.light,
        },
      },
    },
  },

  MuiCard: {
    styleOverrides: {
      root: {
        borderRadius: 14,
        border: `1px solid ${colors.border}`,
        boxShadow: "none",
      },
    },
  },

  MuiPaper: {
    styleOverrides: {
      root: {
        backgroundImage: "none",
      },

      rounded: {
        borderRadius: 12,
      },
    },
  },

  MuiOutlinedInput: {
    styleOverrides: {
      root: {
        borderRadius: 10,
        backgroundColor: "#FFFFFF",

        "& .MuiOutlinedInput-notchedOutline": {
          borderColor: colors.border,
        },

        "&:hover .MuiOutlinedInput-notchedOutline": {
          borderColor: colors.primary.main,
        },

        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
          borderColor: colors.primary.main,
        },
      },
    },
  },

  MuiChip: {
    styleOverrides: {
      root: {
        borderRadius: 8,
        fontWeight: 500,
      },
    },
  },

  MuiDialog: {
    styleOverrides: {
      paper: {
        borderRadius: 18,
      },
    },
  },

  MuiAppBar: {
    styleOverrides: {
      root: {
        backgroundColor: "#FFFFFF",
        color: colors.text.primary,
        boxShadow: "none",
        borderBottom: `1px solid ${colors.border}`,
      },
    },
  },

  MuiBottomNavigation: {
    styleOverrides: {
      root: {
        height: 64,
        backgroundColor: "#FFFFFF",
        borderTop: `1px solid ${colors.border}`,
      },
    },
  },

  MuiBottomNavigationAction: {
    styleOverrides: {
      root: {
        color: colors.text.secondary,

        "&.Mui-selected": {
          color: colors.primary.dark,
        },
      },
    },
  },

  MuiDivider: {
    styleOverrides: {
      root: {
        borderColor: colors.border,
      },
    },
  },
};

export default components;
