import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { api, type User, setToken, getToken, removeToken } from "@/lib/api";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string, role: string) => Promise<void>;
  register: (data: { name: string; email: string; password: string; phone?: string; role: string; address?: string }) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    if (token) {
      api.me().then(setUser).catch(() => removeToken()).finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string, role: string) => {
    const { token, user: u } = await api.login({ email, password, role });
    setToken(token);
    setUser(u);
  };

  const register = async (data: Parameters<typeof api.register>[0]) => {
    const { token, user: u } = await api.register(data);
    setToken(token);
    setUser(u);
  };

  const logout = () => {
    removeToken();
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
