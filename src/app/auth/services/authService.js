import { postRequest } from "app/shared/services/httpService";
import { clearAuth, setAccessToken, setRefreshToken } from "../hooks/useAuth";

export async function userLogin(credentials) {
  const response = await postRequest("/auth/login", credentials);
  if (response.data?.success) {
    setAccessToken(response.data.token);
    setRefreshToken(response.data.refreshToken);
  }
  return response;
}

export async function userLogout() {
  const refreshToken = localStorage.getItem("refreshToken");
  clearAuth();
  if (refreshToken) {
    try {
      await postRequest("/auth/logout", { refreshToken });
    } catch {
      return false;
    }
  }
  return true;
}
