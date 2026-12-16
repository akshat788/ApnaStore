
import {
    Box,
    Card,
    Stack,
    Typography,
    Chip,
} from "@mui/material";

import ProfilePictureEditor from
    "../../components/profile/ProfilePictureEditor";

import CheckCircleOutlineRoundedIcon from
    "@mui/icons-material/CheckCircleOutlineRounded";

import LockOutlinedIcon from
    "@mui/icons-material/LockOutlined";

import { useTranslation } from "react-i18next";

import usePermissions from "../../hooks/usePermissions";

import PersonalInformation from
    "../../components/profile/PersonalInformation";

import AccountSecurity from
    "../../components/profile/AccountSecurity";

const permissionKeys = [
    "canManageProducts",
    "canManageInventory",
    "canManageKhata",
    "canViewProfit",
    "canManageExpenses",
    "canCancelBills",
];

function Profile() {
    const { t, i18n } = useTranslation();

    const {
        user,
        permissions,
    } = usePermissions();

    if (!user) return null;

    const language =
        i18n.resolvedLanguage === "hi"
            ? "hi-IN"
            : "en-IN";

    const loginDate = user.lastLoginAt
        ? new Date(user.lastLoginAt)
        : null;

    const lastLogin =
        loginDate &&
            !Number.isNaN(loginDate.getTime())
            ? new Intl.DateTimeFormat(language, {
                dateStyle: "medium",
                timeStyle: "short",
                timeZone: "Asia/Kolkata",
            }).format(loginDate)
            : t("profile.notAvailable");

    return (
        <Stack
            spacing={3}
            sx={{
                maxWidth: 1100,
                mx: "auto",
                width: "100%",
                pb: 3,
            }}
        >
            <Box>
                <Typography
                    variant="h4"
                    sx={{
                        fontWeight: 700,
                        fontSize: {
                            xs: "1.6rem",
                            sm: "2rem",
                        },
                    }}
                >
                    {t("profile.title")}
                </Typography>

                <Typography
                    color="text.secondary"
                    variant="body2"
                    sx={{ mt: 0.75 }}
                >
                    {t("profile.description")}
                </Typography>
            </Box>

            <Card
                variant="outlined"
                sx={{ p: { xs: 2, sm: 3 } }}
            >
                <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={2.5}
                    sx={{
                        alignItems: {
                            xs: "flex-start",
                            sm: "center",
                        },
                    }}
                >
                    <ProfilePictureEditor key={user._id} />

                    <Box
                        sx={{
                            flex: 1,
                            minWidth: 0,
                            overflowWrap: "anywhere",
                        }}
                    >
                        <Typography
                            variant="h5"
                            sx={{ fontWeight: 700 }}
                        >
                            {user.name}
                        </Typography>

                        <Typography color="text.secondary">
                            @{user.username}
                        </Typography>

                        <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ display: "block", mt: 0.75 }}
                        >
                            {t("profile.lastLogin")}: {lastLogin}
                        </Typography>
                    </Box>

                    <Stack
                        direction="row"
                        useFlexGap
                        spacing={1}
                        sx={{
                            alignItems: "center",
                            justifyContent: {
                                xs: "flex-start",
                                sm: "flex-end",
                            },
                            flexWrap: "wrap",
                            flexShrink: 0,
                        }}
                    >
                        <Chip
                            label={t(`header.${user.role}`)}
                            color="primary"
                            variant="outlined"
                            size="medium"
                            sx={{ height: 32, fontWeight: 600 }}
                        />

                        <Chip
                            label={t(`profile.${user.status}`)}
                            color={
                                user.status === "active"
                                    ? "success"
                                    : "default"
                            }
                            size="medium"
                            sx={{ height: 32, fontWeight: 600 }}
                        />
                    </Stack>
                </Stack>
            </Card>

            <PersonalInformation key={user._id} />

            <AccountSecurity />

            <Card
                variant="outlined"
                sx={{ p: { xs: 2, sm: 3 } }}
            >
                <Stack spacing={2.5}>
                    <Box>
                        <Typography
                            variant="h6"
                            sx={{ fontWeight: 700 }}
                        >
                            {t("profile.permissions")}
                        </Typography>

                        <Typography
                            variant="body2"
                            color="text.secondary"
                        >
                            {t("profile.permissionsDescription")}
                        </Typography>
                    </Box>

                    <Box
                        sx={{
                            display: "grid",
                            gridTemplateColumns: {
                                xs: "1fr",
                                sm: "repeat(2, minmax(0, 1fr))",
                            },
                            gap: 1.5,
                        }}
                    >
                        {permissionKeys.map((permission) => {
                            const allowed =
                                permissions[permission] === true;

                            return (
                                <Stack
                                    key={permission}
                                    direction="row"
                                    spacing={1.5}
                                    sx={{
                                        alignItems: "center",
                                        border: "1px solid",
                                        borderColor: "divider",
                                        borderRadius: 2,
                                        p: 1.5,
                                    }}
                                >
                                    {allowed ? (
                                        <CheckCircleOutlineRoundedIcon
                                            color="success"
                                            fontSize="small"
                                        />
                                    ) : (
                                        <LockOutlinedIcon
                                            color="disabled"
                                            fontSize="small"
                                        />
                                    )}

                                    <Typography
                                        variant="body2"
                                        sx={{ flex: 1 }}
                                    >
                                        {t(`profile.${permission}`)}
                                    </Typography>

                                    <Chip
                                        size="small"
                                        variant="outlined"
                                        color={
                                            allowed
                                                ? "success"
                                                : "default"
                                        }
                                        label={
                                            allowed
                                                ? t("profile.allowed")
                                                : t("profile.restricted")
                                        }
                                    />
                                </Stack>
                            );
                        })}
                    </Box>
                </Stack>
            </Card>
        </Stack>
    );
}

export default Profile;
