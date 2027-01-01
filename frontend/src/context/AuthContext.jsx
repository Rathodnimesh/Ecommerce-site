import { createContext, useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import api from "../api/client";

const AuthContext = createContext(null);

const BUYER_TOKEN_KEY = "shopkart_token";
const BUYER_USER_KEY = "shopkart_user";
const ADMIN_TOKEN_KEY = "shopkart_admin_token";
const ADMIN_USER_KEY = "shopkart_admin_user";

function readStoredUser(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const location = useLocation();

  const [buyerToken, setBuyerToken] = useState(() =>
    localStorage.getItem(BUYER_TOKEN_KEY)
  );
  const [buyerUser, setBuyerUser] = useState(() =>
    readStoredUser(BUYER_USER_KEY)
  );
  const [buyerLoading, setBuyerLoading] = useState(() => {
    const t = localStorage.getItem(BUYER_TOKEN_KEY);
    const u = readStoredUser(BUYER_USER_KEY);
    return Boolean(t && !u);
  });

  const [adminToken, setAdminToken] = useState(() =>
    localStorage.getItem(ADMIN_TOKEN_KEY)
  );
  const [adminUser, setAdminUser] = useState(() =>
    readStoredUser(ADMIN_USER_KEY)
  );
  const [adminLoading, setAdminLoading] = useState(() => {
    const t = localStorage.getItem(ADMIN_TOKEN_KEY);
    const u = readStoredUser(ADMIN_USER_KEY);
    return Boolean(t && !u);
  });

  // Verify buyer session independently
  useEffect(() => {
    let active = true;
    async function verifyBuyer() {
      if (!buyerToken) {
        if (active) setBuyerLoading(false);
        return;
      }
      try {
        const res = await api.get("/api/auth/me", {
          headers: { Authorization: `Bearer ${buyerToken}` },
        });
        if (active) {
          setBuyerUser(res.data);
          localStorage.setItem(BUYER_USER_KEY, JSON.stringify(res.data));
        }
      } catch (err) {
        if (err?.response?.status === 401 && active) {
          localStorage.removeItem(BUYER_TOKEN_KEY);
          localStorage.removeItem(BUYER_USER_KEY);
          setBuyerToken(null);
          setBuyerUser(null);
        }
      } finally {
        if (active) setBuyerLoading(false);
      }
    }
    verifyBuyer();
    return () => {
      active = false;
    };
  }, [buyerToken]);

  // Verify admin session independently so Buyer logins never overwrite Admin on refresh
  useEffect(() => {
    let active = true;
    async function verifyAdmin() {
      if (!adminToken) {
        if (active) setAdminLoading(false);
        return;
      }
      try {
        const res = await api.get("/api/auth/me", {
          headers: { Authorization: `Bearer ${adminToken}` },
        });
        if (active) {
          if (res.data?.role === "admin") {
            setAdminUser(res.data);
            localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(res.data));
          } else {
            localStorage.removeItem(ADMIN_TOKEN_KEY);
            localStorage.removeItem(ADMIN_USER_KEY);
            setAdminToken(null);
            setAdminUser(null);
          }
        }
      } catch (err) {
        if (err?.response?.status === 401 && active) {
          localStorage.removeItem(ADMIN_TOKEN_KEY);
          localStorage.removeItem(ADMIN_USER_KEY);
          setAdminToken(null);
          setAdminUser(null);
        }
      } finally {
        if (active) setAdminLoading(false);
      }
    }
    verifyAdmin();
    return () => {
      active = false;
    };
  }, [adminToken]);

  const persistBuyerSession = (newToken, newUser) => {
    localStorage.setItem(BUYER_TOKEN_KEY, newToken);
    localStorage.setItem(BUYER_USER_KEY, JSON.stringify(newUser));
    setBuyerToken(newToken);
    setBuyerUser(newUser);
  };

  const persistAdminSession = (newToken, newUser) => {
    localStorage.setItem(ADMIN_TOKEN_KEY, newToken);
    localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(newUser));
    setAdminToken(newToken);
    setAdminUser(newUser);
  };

  const register = async ({ full_name, email, password, phone_number }) => {
    const res = await api.post("/api/auth/register", {
      full_name,
      email,
      password,
      phone_number,
    });
    return res.data.user;
  };

  const login = async ({ email, password }) => {
    const res = await api.post("/api/auth/login", { email, password });
    const loggedUser = res.data.user;
    if (loggedUser?.role === "admin") {
      persistAdminSession(res.data.access_token, loggedUser);
    } else {
      persistBuyerSession(res.data.access_token, loggedUser);
    }
    return loggedUser;
  };

  const isOnAdminRoute = location.pathname.startsWith("/admin");

  const logout = () => {
    if (isOnAdminRoute) {
      localStorage.removeItem(ADMIN_TOKEN_KEY);
      localStorage.removeItem(ADMIN_USER_KEY);
      setAdminToken(null);
      setAdminUser(null);
    } else {
      localStorage.removeItem(BUYER_TOKEN_KEY);
      localStorage.removeItem(BUYER_USER_KEY);
      setBuyerToken(null);
      setBuyerUser(null);
    }
  };

  const activeUser = isOnAdminRoute ? adminUser : buyerUser;
  const activeToken = isOnAdminRoute ? adminToken : buyerToken;
  const isAdminAuthenticated = Boolean(
    adminToken && adminUser?.role === "admin"
  );
  const isBuyerAuthenticated = Boolean(buyerToken && buyerUser);

  return (
    <AuthContext.Provider
      value={{
        user: activeUser,
        token: activeToken,
        isAuthenticated: isOnAdminRoute
          ? isAdminAuthenticated
          : isBuyerAuthenticated,
        isAdmin: isAdminAuthenticated,
        isBuyerAuthenticated,
        authLoading: isOnAdminRoute ? adminLoading : buyerLoading,
        adminLoading,
        buyerLoading,
        register,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return ctx;
}
