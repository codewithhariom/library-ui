import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { clearAuth, getAuth } from "app/auth/hooks/useAuth";
import { restoreSession } from "../services/httpService";
import Loader from "./Loader";

export default function RequireAuth() {
  const [authenticated, setAuthenticated] = useState(() => getAuth().accessToken ? true : null);

  useEffect(() => {
    if (authenticated !== null) return;
    let active = true;
    restoreSession().then(
      (token) => { if (active) setAuthenticated(Boolean(token)); },
      () => {
        if (active) {
          clearAuth();
          setAuthenticated(false);
        }
      }
    );
    return () => { active = false; };
  }, [authenticated]);

  if (authenticated === null) return <Loader />;
  return authenticated ? <Outlet /> : <Navigate to="/login" replace />;
}
