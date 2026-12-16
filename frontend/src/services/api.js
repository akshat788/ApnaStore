
import axios from "axios";

import {
  getAccessToken,
  removeAccessToken,
} from "../utils/tokenStorage";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

export const SESSION_EXPIRED_EVENT =
  "apnastore:session-expired";

const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,

  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Attach authentication token
api.interceptors.request.use(
  (config) => {
    if (!config.skipAuth) {
      const token = getAccessToken();

      if (token) {
        config.headers.Authorization =
          `Bearer ${token}`;

        config.apnaStoreRequestToken = token;
      }
    }

    return config;
  },

  (error) => Promise.reject(error)
);

// Handle authentication failures
api.interceptors.response.use(
  (response) => response,

  (error) => {
    const status = error.response?.status;

    const requestToken =
      error.config?.apnaStoreRequestToken;

    const currentToken = getAccessToken();

    if (
      status === 401 &&
      !error.config?.skipAuth &&
      requestToken &&
      requestToken === currentToken
    ) {
      removeAccessToken();

      window.dispatchEvent(
        new CustomEvent(
          SESSION_EXPIRED_EVENT
        )
      );
    }

    return Promise.reject(error);
  }
);

export default api;
