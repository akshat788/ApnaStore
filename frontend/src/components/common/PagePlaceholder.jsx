import {
  Box,
  Card,
  Typography,
  Stack,
} from "@mui/material";

import ConstructionRoundedIcon from "@mui/icons-material/ConstructionRounded";
import { useTranslation } from "react-i18next";

function PagePlaceholder({ title, icon }) {
  const { t } = useTranslation();

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3 }}>
        {title}
      </Typography>

      <Card sx={{ p: 5 }}>
        <Stack
          spacing={2}
          sx={{ alignItems: "center", textAlign: "center" }}
        >
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: "50%",
              backgroundColor: "primary.light",
              color: "primary.dark",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",

              "& svg": {
                fontSize: 40,
              },
            }}
          >
            {icon || <ConstructionRoundedIcon />}
          </Box>

          <Typography variant="h5">
            {title}
          </Typography>

          <Typography color="text.secondary">
            {t("common.underDevelopment")}
          </Typography>
        </Stack>
      </Card>
    </Box>
  );
}

export default PagePlaceholder;
