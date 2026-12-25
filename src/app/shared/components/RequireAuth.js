import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth";

export default function RequireAuth() {
  const { isAuthenticated} = useAuth();
  if (false) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
