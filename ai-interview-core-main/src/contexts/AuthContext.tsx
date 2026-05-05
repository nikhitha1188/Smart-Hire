import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import apiClient, { login as apiLogin } from "../services/api";

export type UserRole = "candidate" | "recruiter";

export interface AuthUser {
  id?: number;
  name?: string;
  email: string;
  role: UserRole;
  organization?: string;
  target_role?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, role: UserRole) => Promise<void>;
  signup: (name: string, email: string, password: string, role: UserRole, organization?: string, candidate_type?: string, target_role?: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      // Legacy cleanup
      localStorage.removeItem("nexus_token");
      localStorage.removeItem("nexus_current_session");

      const token = localStorage.getItem("smarthire_token");
      if (token) {
        try {
          // If we have a token, fetch the user securely from FastAPI /auth/me
          const res = await apiClient.get("/auth/me");
          setUser(res.data);
        } catch {
          localStorage.removeItem("smarthire_token");
        }
      }
      setIsLoading(false);
    };
    fetchUser();
  }, []);

  const login = async (email: string, password: string, role: UserRole) => {
    // Calling apiLogin automatically caches the token in localStorage
    await apiLogin(email, password);
    
    // Fetch live user metrics
    const userRes = await apiClient.get("/auth/me");
    setUser(userRes.data);
  };

  const signup = async (
    name: string,
    email: string,
    password: string,
    role: UserRole,
    organization?: string,
    candidate_type?: string,
    target_role?: string
  ) => {
    // 1. Create the account via FastAPI
    const res = await apiClient.post("/auth/register", {
      name,
      email,
      password,
      role,
      organization,
      candidate_type,
      target_role
    });

    // 2. The register endpoint returns a token — save it immediately
    if (res.data.access_token) {
      localStorage.setItem("smarthire_token", res.data.access_token);
    }

    // 3. Fetch user profile with the new token
    const userRes = await apiClient.get("/auth/me");
    setUser(userRes.data);
  };

  const logout = () => {
    localStorage.removeItem("smarthire_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, signup, logout, isLoading }}>
      {!isLoading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
