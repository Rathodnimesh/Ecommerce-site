import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach the appropriate JWT token (Admin vs Buyer) to outgoing requests
api.interceptors.request.use((config) => {
  // Allow explicit per-request Authorization header (e.g. during session verification)
  if (config.headers?.Authorization) {
    return config;
  }

  const url = config.url || "";
  const isAdminRoute =
    url.startsWith("/api/admin") ||
    window.location.hash.startsWith("#/admin") ||
    window.location.pathname.startsWith("/admin");

  const token = isAdminRoute
    ? localStorage.getItem("shopkart_admin_token") ||
      localStorage.getItem("shopkart_token")
    : localStorage.getItem("shopkart_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function extractErrorMessage(err, fallback = "Something went wrong.") {
  const detail = err?.response?.data?.detail;
  if (typeof detail === "string") {
    return detail;
  }
  if (Array.isArray(detail) && detail.length > 0) {
    return detail.map((item) => item.msg || String(item)).join(" ");
  }
  return err?.message || fallback;
}

export default api;
