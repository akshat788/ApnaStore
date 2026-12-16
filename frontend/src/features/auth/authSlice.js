import { createSlice } from "@reduxjs/toolkit";

import {
  loginUser,
  restoreSession,
  updateUserProfile,
  saveUserProfilePicture,
  changeUserPassword,
  logoutUser,
  logoutEverywhere,
} from "./authThunks";

const initialState = {
  user: null,
  store: null,

  isAuthenticated: false,
  isInitialized: false,

  loading: false,
  initializing: false,

  profileLoading: false,
  pictureLoading: false,
  passwordLoading: false,
  logoutLoading: false,

  sessionRequestId: null,
  profileRequestId: null,
  pictureRequestId: null,
  passwordRequestId: null,
  logoutRequestId: null,

  error: null,
  successMessage: null,
};

const clearPictureRequest = (state) => {
  state.pictureLoading = false;
  state.pictureRequestId = null;
};

const clearSession = (state) => {
  state.user = null;
  state.store = null;

  state.isAuthenticated = false;
  state.isInitialized = true;

  state.loading = false;
  state.initializing = false;

  state.profileLoading = false;
  state.passwordLoading = false;
  state.logoutLoading = false;

  state.sessionRequestId = null;
  state.profileRequestId = null;
  state.passwordRequestId = null;
  state.logoutRequestId = null;

  clearPictureRequest(state);

  state.error = null;
  state.successMessage = null;
};

const applySession = (state, data) => {
  state.user = data?.user || null;
  state.store = data?.store || null;

  state.isAuthenticated = Boolean(state.user);
  state.isInitialized = true;

  state.loading = false;
  state.initializing = false;
  state.sessionRequestId = null;

  clearPictureRequest(state);

  state.error = null;
};

const authSlice = createSlice({
  name: "auth",

  initialState,

  reducers: {
    setUser: (state, action) => {
      if (
        state.user?._id !== action.payload?._id
      ) {
        clearPictureRequest(state);
      }

      state.user = action.payload;

      state.isAuthenticated =
        Boolean(action.payload);
    },

    logout: (state) => {
      clearSession(state);
    },

    setLoading: (state, action) => {
      state.loading = action.payload;
    },

    setError: (state, action) => {
      state.error = action.payload;
    },

    clearError: (state) => {
      state.error = null;
    },

    clearSuccessMessage: (state) => {
      state.successMessage = null;
    },

    sessionExpired: (state) => {
      clearSession(state);

      state.error = {
        statusCode: 401,
        message:
          "Your session has expired. Please log in again.",
      };
    },
  },

  extraReducers: (builder) => {
    builder

      // Login
      .addCase(loginUser.pending, (state, action) => {
        clearPictureRequest(state);

        state.loading = true;
        state.initializing = false;
        state.sessionRequestId = action.meta.requestId;
        state.error = null;
        state.successMessage = null;
      })

      .addCase(loginUser.fulfilled, (state, action) => {
        if (
          state.sessionRequestId !==
          action.meta.requestId
        ) return;

        applySession(state, action.payload);
      })

      .addCase(loginUser.rejected, (state, action) => {
        if (
          state.sessionRequestId !==
          action.meta.requestId
        ) return;

        clearSession(state);

        state.error =
          action.payload || action.error;
      })

      // Restore session
      .addCase(restoreSession.pending, (state, action) => {
        state.initializing = true;
        state.sessionRequestId = action.meta.requestId;
        state.error = null;
      })

      .addCase(restoreSession.fulfilled, (state, action) => {
        if (
          state.sessionRequestId !==
          action.meta.requestId
        ) return;

        if (action.payload) {
          applySession(state, action.payload);
        } else {
          clearSession(state);
        }
      })

      .addCase(restoreSession.rejected, (state, action) => {
        if (
          state.sessionRequestId !==
          action.meta.requestId
        ) return;

        clearSession(state);

        state.error =
          action.payload || action.error;
      })

      // Profile update
      .addCase(updateUserProfile.pending, (state, action) => {
        state.profileLoading = true;
        state.profileRequestId = action.meta.requestId;
        state.error = null;
        state.successMessage = null;
      })

      .addCase(updateUserProfile.fulfilled, (state, action) => {
        if (
          state.profileRequestId !==
          action.meta.requestId
        ) return;

        state.profileLoading = false;
        state.profileRequestId = null;

        if (state.isAuthenticated && state.user) {
          const updatedUser =
            action.payload?.user || action.payload;

          const currentPicture =
            state.user.profilePicture;

          state.user = {
            ...state.user,
            ...updatedUser,
          };

          if (currentPicture !== undefined) {
            state.user.profilePicture =
              currentPicture;
          }

          state.successMessage =
            "Profile updated successfully.";
        }
      })

      .addCase(updateUserProfile.rejected, (state, action) => {
        if (
          state.profileRequestId !==
          action.meta.requestId
        ) return;

        state.profileLoading = false;
        state.profileRequestId = null;

        state.error =
          action.payload || action.error;
      })

      // Profile picture update or removal
      .addCase(
        saveUserProfilePicture.pending,
        (state, action) => {
          state.pictureLoading = true;
          state.pictureRequestId =
            action.meta.requestId;
        }
      )

      .addCase(
        saveUserProfilePicture.fulfilled,
        (state, action) => {
          if (
            state.pictureRequestId !==
            action.meta.requestId
          ) return;

          clearPictureRequest(state);

          if (
            !state.isAuthenticated ||
            !state.user ||
            String(state.user._id) !==
              String(action.payload?._id) ||
            typeof action.payload
              ?.profilePicture !== "string"
          ) return;

          state.user.profilePicture =
            action.payload.profilePicture;
        }
      )

      .addCase(
        saveUserProfilePicture.rejected,
        (state, action) => {
          if (
            state.pictureRequestId !==
            action.meta.requestId
          ) return;

          clearPictureRequest(state);
        }
      )

      // Password change
      .addCase(changeUserPassword.pending, (state, action) => {
        state.passwordLoading = true;
        state.passwordRequestId = action.meta.requestId;
        state.error = null;
        state.successMessage = null;
      })

      .addCase(changeUserPassword.fulfilled, (state, action) => {
        if (
          state.passwordRequestId !==
          action.meta.requestId
        ) return;

        clearSession(state);

        state.successMessage =
          "Password changed. Please log in again.";
      })

      .addCase(changeUserPassword.rejected, (state, action) => {
        if (
          state.passwordRequestId !==
          action.meta.requestId
        ) return;

        state.passwordLoading = false;
        state.passwordRequestId = null;

        state.error =
          action.payload || action.error;
      })

      // Current device logout
      .addCase(logoutUser.pending, (state) => {
        clearSession(state);
      })

      // Global logout
      .addCase(logoutEverywhere.pending, (state, action) => {
        state.logoutLoading = true;
        state.logoutRequestId = action.meta.requestId;
        state.error = null;
      })

      .addCase(logoutEverywhere.fulfilled, (state, action) => {
        if (
          state.logoutRequestId !==
          action.meta.requestId
        ) return;

        clearSession(state);

        state.successMessage =
          "Logged out from all devices.";
      })

      .addCase(logoutEverywhere.rejected, (state, action) => {
        if (
          state.logoutRequestId !==
          action.meta.requestId
        ) return;

        state.logoutLoading = false;
        state.logoutRequestId = null;

        state.error =
          action.payload || action.error;
      });
  },
});

export const {
  setUser,
  logout,
  setLoading,
  setError,
  clearError,
  clearSuccessMessage,
  sessionExpired,
} = authSlice.actions;

export default authSlice.reducer;