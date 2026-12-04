import { apiRequest } from "./api";

export const signupRequest = (payload) =>
  apiRequest("/api/v1/auth/signup", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const loginRequest = (payload) =>
  apiRequest("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const logoutRequest = () =>
  apiRequest("/api/v1/auth/logout", {
    method: "POST",
  });

export const fetchCurrentUser = () => apiRequest("/api/v1/auth/me");
