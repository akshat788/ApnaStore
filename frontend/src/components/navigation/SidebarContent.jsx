import {
  Box,
  Typography,
  Stack,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  Divider,
  Tooltip,
  IconButton,
} from "@mui/material";

import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import usePermissions from "../../hooks/usePermissions";
import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import {
  selectCurrentStore,
} from "../../features/auth/authSelectors";
import { navigationItems } from "./navigationConfig";

function SidebarContent({
  compact = false,
  mobile = false,
  onClose,
}) {
  const { t, i18n } = useTranslation();

  const store = useSelector(selectCurrentStore);

  const storeName =
    (i18n.resolvedLanguage?.startsWith("hi")
      ? store?.nameHindi?.trim()
      : "") ||
    store?.name?.trim() ||
    "ApnaStore";

  const { user, filterNavigation } = usePermissions();

  const visibleItems = filterNavigation(navigationItems);

  const roleLabel = t(`header.${user?.role}`, {
    defaultValue: user?.role === "manager"
      ? "Manager"
      : user?.role || "",
  });

  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "background.paper",
        overflow: "hidden",
      }}
    >
      {/* Brand Section */}
      <Box
        sx={{
          position: "relative",
          px: compact ? 1 : 2.5,
          py: 3,
          pr: mobile ? 6.5 : compact ? 1 : 2.5,
          flexShrink: 0,
        }}
      >
        <Stack
          direction="row"
          sx={{
            alignItems: "center",
            justifyContent: compact ? "center" : "flex-start",
          }}
          spacing={1.2}
        >
          {/* Store Logo */}
          <Box
            sx={{
              width: 42,
              height: 42,
              flexShrink: 0,
              borderRadius: 2.5,
              backgroundColor: "primary.main",
              color: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StorefrontRoundedIcon />
          </Box>

          {/* Store Identity */}
          {!compact && (
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Tooltip title={storeName}>
                <Typography
                  variant="subtitle1"
                  color="primary.dark"
                  sx={{
                    fontWeight: 700,
                    fontSize: mobile ? "1rem" : "0.95rem",
                    lineHeight: 1.35,
                    overflowWrap: "anywhere",
                    whiteSpace: "normal",
                  }}
                >
                  {storeName}
                </Typography>
              </Tooltip>

              <Typography
                variant="caption"
                color="text.secondary"
                noWrap
                sx={{
                  display: "block",
                  fontSize: "0.65rem",
                  lineHeight: 1.5,
                }}
              >
                Powered by ApnaStore
              </Typography>
            </Box>
          )}

        </Stack>

        {/* Mobile Close Button */}
        {mobile && (
          <IconButton
            onClick={onClose}
            aria-label={t("navigation.closeMenu")}
            sx={{
              position: "absolute",
              top: "50%",
              right: 8,
              transform: "translateY(-50%)",
              width: 42,
              height: 42,
              color: "text.secondary",
              borderRadius: 2,

              "&:hover": {
                backgroundColor: "primary.light",
                color: "primary.dark",
              },
            }}
          >
            <CloseRoundedIcon
              sx={{ fontSize: 22 }}
            />
          </IconButton>
        )}
      </Box>

      {/* Section Label */}
      {!compact && (
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            px: 3,
            mb: 1.5,
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: 0.6,
          }}
        >
          {t("navigation.storeManagement")}
        </Typography>
      )}

      {/* Navigation Items */}
      <List
        disablePadding
        sx={{
          px: compact ? 1 : 1.5,
          flexGrow: 1,
          overflowY: "auto",
          overflowX: "hidden",
          minHeight: 0,
        }}
      >
        {visibleItems.map((item) => {
          const Icon = item.icon;

          return (
            <Tooltip
              key={item.id}
              title={compact ? t(item.label) : ""}
              placement="right"
            >
              <ListItemButton
                component={NavLink}
                to={item.path}
                end
                onClick={mobile ? onClose : undefined}
                aria-label={t(item.label)}
                sx={{
                  minHeight: 48,
                  mb: 0.7,
                  px: compact ? 1 : 1.8,
                  borderRadius: 2,

                  justifyContent: compact
                    ? "center"
                    : "flex-start",

                  color: "text.secondary",

                  "&:hover": {
                    backgroundColor: "primary.light",
                    color: "primary.dark",
                  },

                  "&.active": {
                    backgroundColor: "primary.light",
                    color: "primary.dark",

                    "& .MuiListItemIcon-root": {
                      color: "primary.dark",
                    },

                    "& .MuiTypography-root": {
                      fontWeight: 600,
                    },
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: compact ? 0 : 38,
                    justifyContent: "center",
                    color: "inherit",
                  }}
                >
                  <Icon sx={{ fontSize: 22 }} />
                </ListItemIcon>

                {!compact && (
                  <ListItemText
                    primary={t(item.label)}
                    slotProps={{
                      primary: {
                        fontSize: "0.875rem",
                      },
                    }}
                  />
                )}
              </ListItemButton>
            </Tooltip>
          );
        })}
      </List>

      {/* Account Section */}
      <Box
        sx={{
          px: compact ? 1 : 2,
          pb: 2,
          pt: 1,
          flexShrink: 0,
        }}
      >
        <Divider sx={{ mb: 2 }} />

        <Stack
          direction="row"
          spacing={1.5}
          sx={{
            alignItems: "center",
            justifyContent: compact ? "center" : "flex-start",
          }}
        >
          <Avatar
            src={user?.profilePicture || undefined}
            alt={user?.name || ""}
            sx={{
              width: 40,
              height: 40,
              backgroundColor: "primary.light",
              color: "primary.dark",
            }}
          >
            <PersonRoundedIcon />
          </Avatar>

          {!compact && (
            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="body2"
                fontWeight={600}
                noWrap
              >
                {user?.name || t("header.guest")}
              </Typography>

              <Typography
                variant="caption"
                color="text.secondary"
              >
                {roleLabel}
              </Typography>
            </Box>
          )}
        </Stack>
      </Box>
    </Box>
  );
}

export default SidebarContent;
