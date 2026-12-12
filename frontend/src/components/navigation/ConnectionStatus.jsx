
import {
  Box,
  Stack,
  Typography,
  Tooltip,
  CircularProgress,
} from "@mui/material";

import WifiRoundedIcon from "@mui/icons-material/WifiRounded";
import WifiOffRoundedIcon from "@mui/icons-material/WifiOffRounded";
import CloudDoneRoundedIcon from "@mui/icons-material/CloudDoneRounded";
import CloudOffRoundedIcon from "@mui/icons-material/CloudOffRounded";
import CloudSyncRoundedIcon from "@mui/icons-material/CloudSyncRounded";
import CloudQueueRoundedIcon from "@mui/icons-material/CloudQueueRounded";

import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";

function ConnectionStatus() {
  const { t } = useTranslation();

  const {
    isOnline,
    syncStatus,
    pendingSyncCount,
  } = useSelector((state) => state.settings);

  const connectionLabel = isOnline
    ? t("header.online")
    : t("header.offline");

  const connectionColor = isOnline
    ? "success.main"
    : "error.main";

  let syncLabel = t("header.syncNotReady");
  let syncColor = "text.secondary";
  let syncIcon = <CloudQueueRoundedIcon />;

  if (!isOnline) {
    syncLabel = t("header.offline");
    syncColor = "warning.main";
    syncIcon = <CloudOffRoundedIcon />;
  } else if (syncStatus === "syncing") {
    syncLabel = t("header.syncing");
    syncColor = "primary.main";

    syncIcon = (
      <CircularProgress
        size={19}
        color="inherit"
      />
    );
  } else if (syncStatus === "error") {
    syncLabel = t("header.syncError");
    syncColor = "error.main";
    syncIcon = <CloudOffRoundedIcon />;
  } else if (pendingSyncCount > 0) {
    syncLabel = t("header.pendingSync", {
      count: pendingSyncCount,
    });

    syncColor = "warning.main";
    syncIcon = <CloudSyncRoundedIcon />;
  } else if (syncStatus === "synced") {
    syncLabel = t("header.synced");
    syncColor = "success.main";
    syncIcon = <CloudDoneRoundedIcon />;
  }

  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={{ xs: 0.5, sm: 1.5 }}
      sx={{ flexShrink: 0 }}
    >
      {/* Network Status */}
      <Tooltip title={connectionLabel}>
        <Box
          role="status"
          aria-label={connectionLabel}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.6,
            color: connectionColor,
          }}
        >
          {isOnline ? (
            <WifiRoundedIcon
              sx={{ fontSize: 21 }}
            />
          ) : (
            <WifiOffRoundedIcon
              sx={{ fontSize: 21 }}
            />
          )}

          <Typography
            variant="caption"
            fontWeight={600}
            sx={{
              display: {
                xs: "none",
                lg: "block",
              },
            }}
          >
            {connectionLabel}
          </Typography>
        </Box>
      </Tooltip>

      {/* Synchronization Status */}
      <Tooltip title={syncLabel}>
        <Box
          role="status"
          aria-label={syncLabel}
          sx={{
            display: {
              xs: "none",
              sm: "flex",
            },
            alignItems: "center",
            color: syncColor,

            "& svg": {
              fontSize: 22,
            },
          }}
        >
          {syncIcon}
        </Box>
      </Tooltip>
    </Stack>
  );
}

export default ConnectionStatus;
