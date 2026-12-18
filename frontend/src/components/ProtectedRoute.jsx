import { useEffect, useReducer, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import api from "../services/api";
import { getErrorMessage } from "../services/errors";
import LoadingSpinner from "./LoadingSpinner";

const getStoredAuth = () => {
  const rawToken = localStorage.getItem("token");
  const token = rawToken && rawToken.trim() ? rawToken : null;
  let user = null;

  try {
    const parsed = JSON.parse(localStorage.getItem("user"));
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      user = parsed;
    }
  } catch {
    user = null;
  }

  return { token, user };
};

let lastVerifiedToken = null;

/**
 * Komponen ProtectedRoute untuk memastikan halaman terproteksi hanya bisa diakses
 * oleh user yang memiliki token/sesi valid dan role yang diizinkan.
 */
const ProtectedRoute = ({ children, allowedRoles }) => {
  const location = useLocation();
  const [, forceAuthRecheck] = useReducer((x) => x + 1, 0);
  const [retryTick, setRetryTick] = useState(0);
  const [verifyState, setVerifyState] = useState({
    token: null,
    status: "idle", // "idle" | "verified" | "unauthorized" | "error"
    error: "",
    user: null,
  });

  useEffect(() => {
    const handleUnauthorized = () => {
      lastVerifiedToken = null;
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      forceAuthRecheck();
    };

    const handleLogout = () => {
      lastVerifiedToken = null;
      forceAuthRecheck();
    };

    const handleStorage = (e) => {
      if (e.key === "token" || e.key === "user") {
        if (!e.newValue) {
          lastVerifiedToken = null;
        }
        forceAuthRecheck();
      }
    };

    window.addEventListener("sn-auth-unauthorized", handleUnauthorized);
    window.addEventListener("sn-auth-logout", handleLogout);
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("sn-auth-unauthorized", handleUnauthorized);
      window.removeEventListener("sn-auth-logout", handleLogout);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const { token, user: storedUser } = getStoredAuth();
  const hasStoredUser = Boolean(storedUser);
  const storedUserId = storedUser?.id ?? null;
  const storedUserRole = storedUser?.role ?? null;

  useEffect(() => {
    if (!token || !hasStoredUser) {
      lastVerifiedToken = null;
      if (localStorage.getItem("token") || localStorage.getItem("user")) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }
      return;
    }

    if (lastVerifiedToken === token && storedUserRole) {
      return;
    }

    let active = true;
    api
      .get("/user")
      .then((res) => {
        if (!active) return;
        const freshUser = res.data?.user;
        if (!freshUser || typeof freshUser !== "object") {
          lastVerifiedToken = null;
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          setVerifyState({
            token,
            status: "unauthorized",
            error: "",
            user: null,
          });
          return;
        }

        const normalizedUser = { ...freshUser, role: freshUser.role || "user" };
        lastVerifiedToken = token;
        localStorage.setItem("user", JSON.stringify(normalizedUser));
        setVerifyState({
          token,
          status: "verified",
          error: "",
          user: normalizedUser,
        });
      })
      .catch((err) => {
        if (!active) return;
        if (err?.response?.status === 401) {
          lastVerifiedToken = null;
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          setVerifyState({
            token,
            status: "unauthorized",
            error: "",
            user: null,
          });
          return;
        }

        setVerifyState({
          token,
          status: "error",
          error: getErrorMessage(err, "Gagal memverifikasi sesi dengan server."),
          user: null,
        });
      });

    return () => {
      active = false;
    };
  }, [token, hasStoredUser, storedUserId, storedUserRole, retryTick]);

  if (!token || !storedUser) {
    return (
      <Navigate
        to="/?auth=login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  if (verifyState.token === token && verifyState.status === "unauthorized") {
    return (
      <Navigate
        to="/?auth=login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  const isAlreadyVerified = lastVerifiedToken === token && Boolean(storedUserRole);
  const isCurrentVerifySuccess =
    verifyState.token === token && verifyState.status === "verified";
  const isCurrentVerifyError =
    verifyState.token === token && verifyState.status === "error";

  if (isCurrentVerifyError) {
    return (
      <div className="ds-error-boundary" role="alert">
        <div className="ds-error-card">
          <h2>Gagal Memverifikasi Sesi</h2>
          <p>{verifyState.error}</p>
          <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
            <button
              type="button"
              className="ds-btn ds-btn-primary"
              onClick={() => {
                setVerifyState({
                  token: null,
                  status: "idle",
                  error: "",
                  user: null,
                });
                setRetryTick((n) => n + 1);
              }}
            >
              Coba Lagi
            </button>
            <button
              type="button"
              className="ds-btn"
              onClick={() => {
                lastVerifiedToken = null;
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                forceAuthRecheck();
              }}
            >
              Masuk Ulang
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAlreadyVerified && !isCurrentVerifySuccess) {
    return <LoadingSpinner fullPage text="Memeriksa sesi..." />;
  }

  const activeUser =
    (isCurrentVerifySuccess && verifyState.user) || storedUser;
  const role = activeUser?.role || "user";

  if (allowedRoles && !allowedRoles.includes(role)) {
    const fallbackPath = role === "admin" ? "/admin" : "/dashboard";
    if (location.pathname !== fallbackPath) {
      return <Navigate to={fallbackPath} replace />;
    }
    return <Navigate to="/?auth=login" replace />;
  }

  return children;
};

export default ProtectedRoute;
