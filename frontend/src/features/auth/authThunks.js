
import { createAsyncThunk } from "@reduxjs/toolkit";
import i18n from "../../locales/i18n";
import authService from "../../services/authService";

import getApiError from "../../utils/apiError";

import {
    getAccessToken,
    removeAccessToken,
} from "../../utils/tokenStorage";

// Login
export const loginUser = createAsyncThunk(
    "auth/login",

    async (credentials, { rejectWithValue }) => {
        try {
            const data = await authService.login(credentials);

            const language = data?.user?.preferredLanguage;

            if (["en", "hi"].includes(language)) {
                void i18n.changeLanguage(language).catch(() => { });
            }

            return data;
        } catch (error) {
            return rejectWithValue(getApiError(error));
        }
    },

    {
        condition: (_, { getState }) => {
            return !getState().auth.loading;
        },
    }
);

// Restore existing session
export const restoreSession = createAsyncThunk(
    "auth/restoreSession",

    async (_, { rejectWithValue }) => {
        const token = getAccessToken();

        if (!token) {
            return null;
        }

        try {
            const data =
                await authService.getCurrentUser();

            if (getAccessToken() !== token) {
                return null;
            }

            const language = data?.user?.preferredLanguage;

            if (["en", "hi"].includes(language)) {
                void i18n.changeLanguage(language).catch(() => { });
            }

            return data;
        } catch (error) {
            const apiError = getApiError(error);

            if (
                [401, 403].includes(apiError.statusCode) &&
                getAccessToken() === token
            ) {
                removeAccessToken();
            }

            return rejectWithValue(apiError);
        }
    },

    {
        condition: (_, { getState }) => {
            return !getState().auth.initializing;
        },
    }
);

// Update personal profile
export const updateUserProfile = createAsyncThunk(
    "auth/updateProfile",

    async (profileData, { rejectWithValue }) => {
        try {
            return await authService.updateProfile(
                profileData
            );
        } catch (error) {
            return rejectWithValue(getApiError(error));
        }
    },

    {
        condition: (_, { getState }) => {
            return !getState().auth.pictureLoading;
        },
    }
);

// Change password
export const changeUserPassword = createAsyncThunk(
    "auth/changePassword",

    async (passwordData, { rejectWithValue }) => {
        try {
            return await authService.changePassword(
                passwordData
            );
        } catch (error) {
            return rejectWithValue(getApiError(error));
        }
    }
);

// Logout from current device
export const logoutUser = createAsyncThunk(
    "auth/logout",

    async () => {
        authService.logout();

        return null;
    }
);

// Logout from every device
export const logoutEverywhere = createAsyncThunk(
    "auth/logoutEverywhere",

    async (_, { rejectWithValue }) => {
        try {
            return await authService.logoutAllDevices();
        } catch (error) {
            return rejectWithValue(getApiError(error));
        }
    }
);

// Upload, replace or remove personal profile picture
export const saveUserProfilePicture = createAsyncThunk(
    "auth/saveProfilePicture",

    async (
        profilePicture,
        { getState, rejectWithValue }
    ) => {
        try {
            const userId = getState().auth.user?._id;

            if (
                profilePicture !== null &&
                (
                    typeof profilePicture !== "string" ||
                    profilePicture.length === 0
                )
            ) {
                throw new Error("Invalid profile picture");
            }

            const result = profilePicture === null
                ? await authService.removeProfilePicture()
                : await authService.updateProfilePicture(
                    profilePicture
                );

            if (
                !result ||
                !result._id ||
                String(result._id) !== String(userId) ||
                typeof result.profilePicture !== "string"
            ) {
                throw new Error(
                    "Invalid profile picture response"
                );
            }

            return result;
        } catch (error) {
            return rejectWithValue(getApiError(error));
        }
    },

    {
        condition: (_, { getState }) => {
            const auth = getState().auth;

            return Boolean(
                auth.isAuthenticated &&
                auth.user?._id &&
                !auth.loading &&
                !auth.initializing &&
                !auth.profileLoading &&
                !auth.pictureLoading &&
                !auth.passwordLoading &&
                !auth.logoutLoading
            );
        },
    }
);