import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useLocation } from "wouter";
import { getMe, login as apiLogin, devLogin as apiDevLogin } from "@workspace/api-client-react";
import type { SessionInfo } from "@workspace/api-client-react";
import { initAuthTokenGetter, getToken, setToken, clearToken } from "@/lib/auth";

interface AuthContextType {
  user: SessionInfo | null;
  isLoading: boolean;
  login: (email: string) => Promise<void>;
  devLogin: (password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [, setLocation] = useLocation();

  useEffect(() => {
    // Initialize auth token getter
    initAuthTokenGetter();

    // Check if user has existing token
    const token = getToken();
    if (token) {
      getMe()
        .then((sessionInfo) => {
          setUser(sessionInfo);
        })
        .catch(() => {
          clearToken();
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }
  }, []);

  const handleLogin = async (email: string) => {
    const result = await apiLogin({ email });
    setToken(result.token);
    setUser(result.user);
    setLocation("/");
  };

  const handleDevLogin = async (password: string) => {
    const result = await apiDevLogin({ password });
    setToken(result.token);
    setUser(result.user);
    setLocation("/dev");
  };

  const handleLogout = () => {
    clearToken();
    setUser(null);
    setLocation("/login");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login: handleLogin,
        devLogin: handleDevLogin,
        logout: handleLogout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
