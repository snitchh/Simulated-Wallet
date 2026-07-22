import { setAuthTokenGetter } from "@workspace/api-client-react";

const TOKEN_KEY = "testvault_token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

// Call this once at app startup to wire Bearer auth into every API call
export function initAuthTokenGetter(): void {
  setAuthTokenGetter(getToken);
}
