import { useState, useEffect } from "react";
let authState = { accessToken: null, user: null, refreshToken: null };

export function setUser(user) {
  authState = { ...authState, user };
}
export function setAccessToken(token) {
  authState = { ...authState, accessToken: token };
}
export function setRefreshToken(token) {
  localStorage.setItem("refreshToken", token);
  authState = { ...authState, refreshToken: token };
}
export function clearAuth() {
  authState = { accessToken: null, user: null };
}

export function getAuth() {
  return authState;
}

export function useAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState(true);

  useEffect(() => {
    const {accessToken} = getAuth();
    if (accessToken) {
      setIsAuthenticated(true);
    } else {
      setIsAuthenticated(false);
      clearAuth()
    }
  }, []);
  return { isAuthenticated };
}
