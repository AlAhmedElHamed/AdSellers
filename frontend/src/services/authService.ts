import { api } from './api';
import { 
  User, 
  AuthResponse, 
  LoginCredentials, 
  RegisterData,
  UserRoleType 
} from '../types/auth';
import { ApiResponse } from '../types/common';

export class AuthService {
  // Login user
  static async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await api.post<{success: boolean; data: AuthResponse; message?: string}>('/auth/login', credentials);
    if (!response.success) {
      throw new Error(response.message || 'Login failed');
    }
    return response.data;
  }

  // Register new user
  static async register(data: RegisterData): Promise<AuthResponse> {
    const response = await api.post<{success: boolean; data: AuthResponse; message?: string}>('/auth/register', data);
    if (!response.success) {
      throw new Error(response.message || 'Registration failed');
    }
    return response.data;
  }

  // Refresh access token
  static async refreshToken(refreshToken: string): Promise<AuthResponse> {
    const response = await api.post<{success: boolean; data: AuthResponse; message?: string}>('/auth/refresh', {
      refreshToken,
    });
    if (!response.success) {
      throw new Error(response.message || 'Token refresh failed');
    }
    return response.data;
  }

  // Get current user profile
  static async getCurrentUser(): Promise<User> {
    const response = await api.get<ApiResponse<User>>('/auth/me');
    return response.data;
  }

  // Update user profile
  static async updateProfile(updates: Partial<User>): Promise<User> {
    const response = await api.patch<ApiResponse<User>>('/auth/profile', updates);
    return response.data;
  }

  // Logout user
  static async logout(): Promise<void> {
    await api.post('/auth/logout');
  }

  // Forgot password
  static async forgotPassword(email: string): Promise<void> {
    await api.post('/auth/forgot-password', { email });
  }

  // Reset password
  static async resetPassword(token: string, password: string): Promise<void> {
    await api.post('/auth/reset-password', { token, password });
  }

  // Change password
  static async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await api.post('/auth/change-password', {
      currentPassword,
      newPassword,
    });
  }

  // Verify email
  static async verifyEmail(token: string): Promise<void> {
    await api.post('/auth/verify-email', { token });
  }

  // Resend verification email
  static async resendVerificationEmail(): Promise<void> {
    await api.post('/auth/resend-verification');
  }
}