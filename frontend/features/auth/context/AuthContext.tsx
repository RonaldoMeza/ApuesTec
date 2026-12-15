"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@heroui/react";
import { authService } from "@/features/auth/services/auth.service";
import { refreshSession, setAccessToken, setSessionExpiredHandler } from "@/shared/services/api-client";
import type {
  AuthResponse,
  ChangePasswordRequest,
  LoginRequest,
  RegisterRequest,
  UserInfo,
} from "@/features/auth/types/auth.types";

interface AuthContextType {
  user: UserInfo | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (data: LoginRequest) => Promise<void>;
  loginWithGoogle: (idToken: string) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  changePassword: (data: ChangePasswordRequest) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    setSessionExpiredHandler(() => setUser(null));
    // Versiones anteriores guardaban los tokens en localStorage: se eliminan.
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");

    refreshSession().then((session) => {
      setUser(session?.user ?? null);
      setIsLoading(false);
    });
    return () => setSessionExpiredHandler(null);
  }, []);

  const startSession = useCallback(
    (session: AuthResponse, title: string) => {
      setAccessToken(session.accessToken);
      setUser(session.user);
      toast.success(title, { description: `Hola, ${session.user.fullName}` });
      router.push("/dashboard");
    },
    [router],
  );

  const login = useCallback(
    async (data: LoginRequest) => startSession(await authService.login(data), "Sesión iniciada"),
    [startSession],
  );

  const loginWithGoogle = useCallback(
    async (idToken: string) => startSession(await authService.google(idToken), "Sesión iniciada con Google"),
    [startSession],
  );

  const register = useCallback(
    async (data: RegisterRequest) => startSession(await authService.register(data), "Cuenta creada"),
    [startSession],
  );

  const endSession = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    router.push("/login");
  }, [router]);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // La sesion local se cierra aunque el servidor no responda.
    }
    endSession();
    toast.info("Sesión cerrada");
  }, [endSession]);

  const changePassword = useCallback(
    async (data: ChangePasswordRequest) => {
      // El servidor revoca todas las sesiones al cambiar la contrasena.
      await authService.changePassword(data);
      endSession();
      toast.success("Contraseña actualizada", { description: "Inicia sesión con tu nueva contraseña." });
    },
    [endSession],
  );

  return (
    <AuthContext.Provider
      value={{ user, isLoading, isAuthenticated: !!user, login, loginWithGoogle, register, logout, changePassword }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
