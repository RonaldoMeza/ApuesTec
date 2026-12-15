import { apiRequest } from "@/shared/services/api-client";
import type {
  AuthResponse,
  ChangePasswordRequest,
  LoginRequest,
  RegisterRequest,
} from "@/features/auth/types/auth.types";

export const authService = {
  register(data: RegisterRequest): Promise<AuthResponse> {
    return apiRequest<AuthResponse>("/auth/register", { method: "POST", body: data, skipAuth: true });
  },

  login(data: LoginRequest): Promise<AuthResponse> {
    return apiRequest<AuthResponse>("/auth/login", { method: "POST", body: data, skipAuth: true });
  },

  google(idToken: string): Promise<AuthResponse> {
    return apiRequest<AuthResponse>("/auth/google", { method: "POST", body: { idToken }, skipAuth: true });
  },

  // El refresh token viaja en la cookie HttpOnly.
  logout(): Promise<void> {
    return apiRequest<void>("/auth/logout", { method: "POST", skipAuth: true });
  },

  changePassword(data: ChangePasswordRequest): Promise<void> {
    return apiRequest<void>("/auth/change-password", { method: "POST", body: data });
  },
};
