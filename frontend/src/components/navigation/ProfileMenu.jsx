import { useState } from "react";

import {
  Box,
  Stack,
  Avatar,
  Typography,
  ButtonBase,
  Menu,
  MenuItem,
  ListItemIcon,
  Divider,
} from "@mui/material";

import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import KeyboardArrowDownRoundedIcon from "@mui/icons-material/KeyboardArrowDownRounded";

import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import { useDispatch } from "react-redux";

import LogoutRoundedIcon from
  "@mui/icons-material/LogoutRounded";

import usePermissions from "../../hooks/usePermissions";

import { ACTIONS } from "../../config/permissionConfig";

import { logoutUser } from "../../features/auth/authThunks";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

function ProfileMenu() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { can } = usePermissions();
  const [anchorEl, setAnchorEl] = useState(null);

  const user = useSelector(
    (state) => state.auth.user
  );

  const open = Boolean(anchorEl);

  const displayName =
    user?.name || t("header.guest");

  const roleLabel = t(`header.${user?.role}`, {
    defaultValue:
      user?.role === "manager"
        ? "Manager"
        : user?.role || t("header.guest"),
  });

  const handleOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleSettings = () => {
    handleClose();
    navigate("/settings");
  };
  const handleProfile = () => {
    handleClose();
    navigate("/profile");
  };

  const handleLogout = () => {
    handleClose();
    dispatch(logoutUser());
    navigate("/login", { replace: true });
  };

  return (
    <>
      <ButtonBase
        onClick={handleOpen}
        aria-label={t("header.profile")}
        aria-haspopup="menu"
        aria-expanded={open}
        sx={{
          borderRadius: 2,
          p: { xs: 0.25, sm: 0.75 },
          flexShrink: 0,

          "&:hover": {
            backgroundColor: "primary.light",
          },
        }}
      >
        <Stack
          direction="row"
          sx={{ alignItems: "center" }}
          spacing={1}
        >
          <Avatar
            src={user?.profilePicture || undefined}
            alt={user?.name || ""}
            sx={{
              width: { xs: 34, sm: 40 },
              height: { xs: 34, sm: 40 },
              backgroundColor: "primary.light",
              color: "primary.dark",
            }}
          >
            {user?.name ? (
              user.name.charAt(0).toUpperCase()
            ) : (
              <PersonRoundedIcon />
            )}
          </Avatar>

          <Box
            sx={{
              textAlign: "left",
              maxWidth: 140,

              display: {
                xs: "none",
                lg: "block",
              },
            }}
          >
            <Typography
              variant="body2"
              fontWeight={600}
              noWrap
            >
              {displayName}
            </Typography>

            <Typography
              variant="caption"
              color="text.secondary"
              noWrap
            >
              {roleLabel}
            </Typography>
          </Box>

          <KeyboardArrowDownRoundedIcon
            sx={{
              color: "text.secondary",

              display: {
                xs: "none",
                lg: "block",
              },
            }}
          />
        </Stack>
      </ButtonBase>

      {/* Profile Dropdown */}
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
        slotProps={{
          paper: {
            sx: {
              mt: 1.5,
              width: 230,
              maxWidth: "calc(100vw - 24px)",
              borderRadius: 3,
              border: "1px solid",
              borderColor: "divider",
              boxShadow:
                "0 8px 30px rgba(0,0,0,0.08)",
            },
          },
        }}
      >
        {/* Account Information */}
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography
            variant="subtitle2"
            fontWeight={700}
            noWrap
          >
            {displayName}
          </Typography>

          <Typography
            variant="caption"
            color="text.secondary"
          >
            {roleLabel}
          </Typography>
        </Box>

        <Divider />

        <MenuItem onClick={handleProfile}>
          <ListItemIcon>
            <PersonRoundedIcon fontSize="small" />
          </ListItemIcon>

          {t("header.accountSettings")}
        </MenuItem>

        {can(ACTIONS.MANAGE_SETTINGS) && (
          <MenuItem onClick={handleSettings}>
            <ListItemIcon>
              <StorefrontRoundedIcon fontSize="small" />
            </ListItemIcon>

            {t("header.manageStore")}
          </MenuItem>
        )}

        <Divider />

        <MenuItem
          onClick={handleLogout}
          sx={{ color: "error.main" }}
        >
          <ListItemIcon>
            <LogoutRoundedIcon
              fontSize="small"
              sx={{ color: "error.main" }}
            />
          </ListItemIcon>

          {t("common.logout", {
            defaultValue: "Logout",
          })}
        </MenuItem>
      </Menu>
    </>
  );
}

export default ProfileMenu;
