"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import api from "../service/api";
import toast from "react-hot-toast";

const AuthContext = createContext(null);

const PUBLIC_ROUTES = ["/auth", "/terms", "/privacy"];

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  const isPublicRoute = PUBLIC_ROUTES.some((route) =>
    pathname?.startsWith(route)
  );
  const isAuthRoute = pathname?.startsWith("/auth");

  useEffect(() => {
    let isMounted = true;

    const verifySession = async () => {
      const savedUser = localStorage.getItem("user");
      const savedToken = localStorage.getItem("token");

      if (savedToken && savedToken !== "undefined" && savedToken !== "null") {
        setToken(savedToken);
        document.cookie = `token=${savedToken}; path=/; max-age=604800; SameSite=Lax`;
      }

      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
        } catch {
          setUser(null);
        }
      }

      try {
        let res;
        try {
          res = await api.get("/api/me");
        } catch (meErr) {
          if (meErr.response?.status === 404) {
            res = await api.get("/api/auth/me");
          } else {
            throw meErr;
          }
        }

        if (!isMounted) return;

        const verifiedUser = res.data?.data || res.data?.user;
        if (res.data?.success && verifiedUser) {
          setUser(verifiedUser);
          localStorage.setItem("user", JSON.stringify(verifiedUser));

          const latestToken = localStorage.getItem("token");
          if (latestToken) {
            setToken(latestToken);
          }

          if (isAuthRoute) {
            router.replace("/");
          }
        } else {
          setUser(null);
          setToken(null);
          if (!isPublicRoute) {
            router.replace("/auth");
          }
        }
      } catch (err) {
        if (!isMounted) return;

        const status = err.response?.status;
        if (status === 401 || status === 403 || !savedUser) {
          setUser(null);
          setToken(null);
          localStorage.removeItem("user");
          localStorage.removeItem("token");
          localStorage.removeItem("refreshToken");
          document.cookie = "token=; path=/; max-age=0; SameSite=Lax";

          if (!isPublicRoute) {
            router.replace("/auth?expired=1");
          }
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    verifySession();

    return () => {
      isMounted = false;
    };
    // Verify session once on mount/refresh; pathname only read for initial route check
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (credentials) => {
    try {
      const response = await api.post("/login/user", credentials);
      const result = response.data;
      const receivedToken = result.token || result.data?.token;
      const receivedRefreshToken =
        result.refreshToken || result.data?.refreshToken;

      if (response.status === 200 || result.success || receivedToken) {
        const userData = result.data || { email: credentials.email };
        setUser(userData);
        localStorage.setItem("user", JSON.stringify(userData));

        if (receivedToken) {
          setToken(receivedToken);
          localStorage.setItem("token", receivedToken);
          document.cookie = `token=${receivedToken}; path=/; max-age=604800; SameSite=Lax`;
        }

        if (receivedRefreshToken) {
          localStorage.setItem("refreshToken", receivedRefreshToken);
        }

        return {
          success: true,
          message: result.message || "Logged in successfully",
        };
      } else {
        return {
          success: false,
          message: result.message || "Invalid email or password",
        };
      }
    } catch (err) {
      console.error("Login axios error:", err);
      const message =
        err.response?.data?.message ||
        (err.request
          ? "Failed to connect to backend server on port 8000. Is it running?"
          : "An unexpected error occurred during login.");
      return {
        success: false,
        message,
      };
    }
  };

  const register = async (userData) => {
    try {
      const response = await api.post("/signup/user", {
        name: userData.name,
        email: userData.email,
        password: userData.password,
        phone: userData.phone || "",
      });

      const result = response.data;

      if (
        response.status === 201 ||
        result.message === "User created successfully"
      ) {
        return await login({
          email: userData.email,
          password: userData.password,
        });
      } else {
        return {
          success: false,
          message: result.message || "Registration failed.",
        };
      }
    } catch (err) {
      console.error("Register axios error:", err);
      const message =
        err.response?.data?.message ||
        (err.request
          ? "Failed to connect to backend server on port 8000. Is it running?"
          : "An unexpected error occurred during registration.");
      return {
        success: false,
        message,
      };
    }
  };

  const logout = async () => {
    try {
      const res = await api.post("/logout/user");
      if (res.status === 200 || res.data.success) {
        toast.success(res.data.message || "Logged out successfully");
      } else {
        toast.error(res.data.message || "Logout failed");
      }
    } catch (err) {
      console.error("Logout error:", err);
      const message =
        err.response?.data?.message ||
        (err.request
          ? "Failed to connect to backend server on port 8000. Is it running?"
          : "An unexpected error occurred during logout.");
      toast.error(message);
    } finally {
      setUser(null);
      setToken(null);
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
      document.cookie = "token=; path=/; max-age=0; SameSite=Lax";
      window.location.href = "/auth?logout=1";
    }
  };

  const shouldBlockProtectedRender = !isPublicRoute && (loading || !user);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {shouldBlockProtectedRender ? (
        <div className="min-h-screen flex items-center justify-center bg-base-100">
          <div className="flex flex-col items-center gap-3">
            <span className="loading loading-spinner loading-lg text-primary"></span>
            <p className="text-sm text-base-content/60">Verifying session...</p>
          </div>
        </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
