
import {
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";

import { useTranslation } from "react-i18next";

function LanguageSwitcher() {
  const { i18n, t } = useTranslation();

  const handleLanguageChange = (_, newLanguage) => {
    if (newLanguage) {
      i18n.changeLanguage(newLanguage);
    }
  };

  return (
    <ToggleButtonGroup
      value={i18n.resolvedLanguage || "en"}
      exclusive
      onChange={handleLanguageChange}
      size="small"
      aria-label={t("common.language")}
      sx={{
        backgroundColor: "background.paper",

        "& .MuiToggleButton-root": {
          px: 2,
          py: 0.8,
          borderColor: "divider",
          textTransform: "none",
          fontWeight: 600,
        },

        "& .Mui-selected": {
          backgroundColor: "primary.light",
          color: "primary.dark",

          "&:hover": {
            backgroundColor: "primary.light",
          },
        },
      }}
    >
      <ToggleButton value="en">
        English
      </ToggleButton>

      <ToggleButton value="hi">
        हिंदी
      </ToggleButton>
    </ToggleButtonGroup>
  );
}

export default LanguageSwitcher;
