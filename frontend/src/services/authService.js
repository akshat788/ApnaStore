import api from "./api";

import {
  setAccessToken,
  removeAccessToken,
} from "../utils/tokenStorage";

// Login
export const login = async (credentials) => {
  const response = await api.post(
    "/auth/login",
    {
      username: credentials.username,
      password: credentials.password,
    },
    {
      skipAuth: true,
    }
  );

  const data = response.data.data;

  if (!data?.accessToken || !data?.user) {
    throw new Error(
      "Invalid authentication response"
    );
  }

  setAccessToken(data.accessToken);

  return data;
};

// Retrieve authenticated user
export const getCurrentUser = async () => {
  const response = await api.get("/auth/me");

  return response.data.data;
};

// Update personal profile
export const updateProfile = async (profileData) => {
  const response = await api.patch(
    "/auth/profile",
    profileData
  );

  return response.data.data;
};

// Upload or replace profile picture
export const updateProfilePicture = async (
  profilePicture
) => {
  const response = await api.patch(
    "/auth/profile-picture",
    {
      profilePicture,
    }
  );

  return response.data.data;
};

// Remove profile picture
export const removeProfilePicture = async () => {
  const response = await api.delete(
    "/auth/profile-picture"
  );

  return response.data.data;
};

// Change account password
export const changePassword = async (
  passwordData
) => {
  const response = await api.patch(
    "/auth/change-password",
    {
      currentPassword:
        passwordData.currentPassword,

      newPassword:
        passwordData.newPassword,
    }
  );

  removeAccessToken();

  return response.data.data;
};

// Logout from current device
export const logout = () => {
  removeAccessToken();
};

// Logout from every device
export const logoutAllDevices = async () => {
  const response = await api.post(
    "/auth/logout-all"
  );

  removeAccessToken();

  return response.data.data;
};

const authService = {
  login,
  getCurrentUser,
  updateProfile,
  updateProfilePicture,
  removeProfilePicture,
  changePassword,
  logout,
  logoutAllDevices,
};

export default authService;