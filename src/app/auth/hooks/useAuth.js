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
  localStorage.removeItem("refreshToken");
  authState = { accessToken: null, user: null, refreshToken: null };
}

export function getAuth() {
  return authState;
}

