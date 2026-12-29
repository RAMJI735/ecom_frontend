import axios from "axios";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: BACKEND_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    // If sending FormData, delete Content-Type so browser can set boundary correctly
    if (typeof FormData !== "undefined" && config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      if (token && token !== "undefined" && token !== "null") {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

let refreshPromise = null;
let isRedirecting = false;

const AUTH_SKIP_REFRESH_PATHS = [
  "/login/user",
  "/signup/user",
  "/logout/user",
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/signup",
  "/api/auth/logout",
  "/api/auth/refresh",
  "/api/auth/refresh-token",
  "/api/auth/new-accesstoken",
  "/api/auth/new-access-token",
];

const PUBLIC_CLIENT_PATHS = ["/auth", "/terms", "/privacy"];

const clearClientAuth = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem("token");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("user");
  document.cookie = "token=; path=/; max-age=0; SameSite=Lax";
};

const refreshAccessToken = async () => {
  const storedRefreshToken =
    typeof window !== "undefined" ? localStorage.getItem("refreshToken") : null;

  const res = await axios.post(
    `${BACKEND_URL}/api/auth/refresh-token`,
    storedRefreshToken ? { refreshToken: storedRefreshToken } : {},
    {
      withCredentials: true,
      headers: storedRefreshToken
        ? { "x-refresh-token": storedRefreshToken }
        : {},
    }
  );

  const newToken =
    res.data?.token ||
    res.data?.accessToken ||
    res.data?.data?.token ||
    res.data?.data?.accessToken;

  if (!newToken) {
    throw new Error("Refresh response did not include an access token");
  }

  if (typeof window !== "undefined") {
    localStorage.setItem("token", newToken);
    document.cookie = `token=${newToken}; path=/; max-age=604800; SameSite=Lax`;
  }

  return newToken;
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const requestUrl = originalRequest?.url || "";

    const shouldSkipRefresh = AUTH_SKIP_REFRESH_PATHS.some((path) =>
      requestUrl.includes(path)
    );

    if (
      typeof window !== "undefined" &&
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !shouldSkipRefresh
    ) {
      originalRequest._retry = true;

      try {
        if (!refreshPromise) {
          refreshPromise = refreshAccessToken().finally(() => {
            refreshPromise = null;
          });
        }

        const newToken = await refreshPromise;
        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        clearClientAuth();

        const currentPath = window.location.pathname;
        const isPublic = PUBLIC_CLIENT_PATHS.some((p) =>
          currentPath.startsWith(p)
        );
        const isMeRequest =
          requestUrl.includes("/api/me") || requestUrl.includes("/api/auth/me");

        // Let AuthProvider handle redirects for /api/me; redirect for subsequent API 401s
        if (!isMeRequest && !isPublic && !isRedirecting) {
          isRedirecting = true;
          window.location.href = "/auth?expired=1";
        }

        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
