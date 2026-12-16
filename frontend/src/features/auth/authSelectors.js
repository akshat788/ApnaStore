
export const selectAuth = (state) =>
  state.auth;

export const selectCurrentUser = (state) =>
  state.auth.user;

export const selectCurrentStore = (state) =>
  state.auth.store;

export const selectIsAuthenticated = (state) =>
  state.auth.isAuthenticated;

export const selectIsInitialized = (state) =>
  state.auth.isInitialized;

export const selectAuthLoading = (state) =>
  state.auth.loading;

export const selectAuthInitializing = (state) =>
  state.auth.initializing;

export const selectAuthError = (state) =>
  state.auth.error;

export const selectAuthSuccess = (state) =>
  state.auth.successMessage;

export const selectProfileLoading = (state) =>
  state.auth.profileLoading;

export const selectPasswordLoading = (state) =>
  state.auth.passwordLoading;

export const selectLogoutLoading = (state) =>
  state.auth.logoutLoading;

export const selectUserRole = (state) =>
  state.auth.user?.role || null;

export const selectUserPermissions = (state) =>
  state.auth.user?.permissions || null;

export const selectIsOwner = (state) =>
  state.auth.user?.role === "owner";

export const selectIsManager = (state) =>
  state.auth.user?.role === "manager";

export const selectIsStaff = (state) =>
  state.auth.user?.role === "staff";

export const selectProfilePicture = (state) =>
  state.auth.user?.profilePicture || "";

export const selectProfilePictureLoading = (state) =>
  state.auth.pictureLoading;