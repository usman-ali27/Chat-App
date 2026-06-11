import {
  createContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import axiosInstance from "../utils/axiosInstance";
import { initializeSocket, disconnectSocket } from "../services/socketService";

type User = {
  _id: string;
  name: string;
  email: string;
  createdAt?: string;
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = async () => {
    try {
      const res = await axiosInstance.get("/auth/me");
      setUser(res.data);
      initializeSocket(res.data._id);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await axiosInstance.post("/auth/login", { email, password });
    setUser(res.data);
    initializeSocket(res.data._id);
    return res.data;
  };

  const register = async (name: string, email: string, password: string) => {
    const res = await axiosInstance.post("/auth/register", {
      name,
      email,
      password,
    });
    return res.data;
  };

  const logout = async () => {
    await axiosInstance.post("/auth/logout");
    disconnectSocket();
    setUser(null);
  };

  const value = useMemo(
    () => ({ user, loading, login, register, logout, checkAuth }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
