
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

import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { navigationItems } from "./navigationConfig";

function SidebarContent({
  compact = false,
  mobile = false,
  onClose,
}) {
  const { t } = useTranslation();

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
          alignItems="center"
          justifyContent={
            compact ? "center" : "flex-start"
          }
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

          {/* Application Name */}
          {!compact && (
            <Typography
              variant="h5"
              fontWeight={700}
              color="primary.dark"
              noWrap
              sx={{
                fontSize: mobile
                  ? "1.1rem"
                  : "1.125rem",
                minWidth: 0,
              }}
            >
              ApnaStore
            </Typography>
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
        {navigationItems.map((item) => {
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
          alignItems="center"
          justifyContent={
            compact ? "center" : "flex-start"
          }
        >
          <Avatar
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
                {t("navigation.storeOwner")}
              </Typography>

              <Typography
                variant="caption"
                color="text.secondary"
              >
                {t("navigation.administrator")}
              </Typography>
            </Box>
          )}
        </Stack>
      </Box>
    </Box>
  );
}

export default SidebarContent;
