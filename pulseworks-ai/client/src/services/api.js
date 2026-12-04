const API_BASE = import.meta.env.VITE_API_URL || "";

export const getStoredToken = () => localStorage.getItem("pulseworks_token");
export const setStoredToken = (token) => {
  if (token) localStorage.setItem("pulseworks_token", token);
  else localStorage.removeItem("pulseworks_token");
};

export async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  const data = await response.json().catch(() => ({
    success: false,
    message: "Unexpected server response.",
  }));

  if (!response.ok) {
    const error = new Error(data.message || "Request failed");
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const getFileUrl = (urlPath) => {
  if (!urlPath) return "";
  if (urlPath.startsWith("http")) return urlPath;
  return `${API_BASE}${urlPath}`;
};
