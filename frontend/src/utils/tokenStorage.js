
const ACCESS_TOKEN_KEY = "apnastore_access_token";

export const getAccessToken = () => {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
};

export const setAccessToken = (token) => {
  if (
    typeof token !== "string" ||
    !token.trim()
  ) {
    throw new Error("Invalid access token");
  }

  localStorage.setItem(
    ACCESS_TOKEN_KEY,
    token
  );
};

export const removeAccessToken = () => {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
};

export const hasAccessToken = () => {
  return Boolean(getAccessToken());
};
