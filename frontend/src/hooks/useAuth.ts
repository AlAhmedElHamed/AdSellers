import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { AuthService } from '../services/authService';
import { LoginCredentials, RegisterData, User, UserRoleType } from '../types/auth';
import { queryKeys } from '../services/queryClient';
import { TokenStorage } from '../services/api';

// Hook for current user data with React Query
export const useCurrentUser = () => {
  const { isAuthenticated } = useAuthStore();
  
  return useQuery({
    queryKey: queryKeys.userProfile(),
    queryFn: AuthService.getCurrentUser,
    enabled: isAuthenticated && !!TokenStorage.getAccessToken(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error: any) => {
      // Don't retry on 401 errors
      if (error?.response?.status === 401) return false;
      return failureCount < 2;
    },
  });
};

// Hook for user permissions
export const usePermissions = () => {
  const { data: user } = useCurrentUser();
  const { hasRole, hasAnyRole, canAccessDashboard } = useAuthStore();
  
  return {
    hasRole: (role: UserRoleType) => hasRole(role),
    hasAnyRole: (roles: UserRoleType[]) => hasAnyRole(roles),
    canAccessDashboard: (dashboard: UserRoleType) => canAccessDashboard(dashboard),
    userRole: user?.role as UserRoleType,
    isLoading: !user,
  };
};

// Hook for login mutation
export const useLogin = () => {
  const queryClient = useQueryClient();
  const { login: storeLogin } = useAuthStore();
  
  return useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      await storeLogin(credentials);
      // Get the user from the store after successful login
      const { user } = useAuthStore.getState();
      return user;
    },
    onSuccess: (user) => {
      if (user) {
        // Update React Query cache with user data
        queryClient.setQueryData(queryKeys.userProfile(), user);
        // Invalidate and refetch user-related queries
        queryClient.invalidateQueries({ queryKey: queryKeys.users });
      }
    },
    onError: (error) => {
      console.error('Login failed:', error);
    },
  });
};

// Hook for register mutation
export const useRegister = () => {
  const queryClient = useQueryClient();
  const { register: storeRegister } = useAuthStore();
  
  return useMutation({
    mutationFn: async (data: RegisterData) => {
      await storeRegister(data);
      return AuthService.getCurrentUser();
    },
    onSuccess: (user) => {
      // Update React Query cache with user data
      queryClient.setQueryData(queryKeys.userProfile(), user);
      // Invalidate and refetch user-related queries
      queryClient.invalidateQueries({ queryKey: queryKeys.users });
    },
    onError: (error) => {
      console.error('Registration failed:', error);
    },
  });
};

// Hook for logout mutation
export const useLogout = () => {
  const queryClient = useQueryClient();
  const { logout: storeLogout } = useAuthStore();
  
  return useMutation({
    mutationFn: async () => {
      await AuthService.logout();
      storeLogout();
    },
    onSuccess: () => {
      // Clear all cached data
      queryClient.clear();
      // Redirect to login page
      window.location.href = '/login';
    },
    onError: (error) => {
      console.error('Logout failed:', error);
      // Even if logout fails, clear local state
      storeLogout();
      queryClient.clear();
      window.location.href = '/login';
    },
  });
};

// Hook for updating user profile
export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  const { updateUser } = useAuthStore();
  
  return useMutation({
    mutationFn: (updates: Partial<User>) => AuthService.updateProfile(updates),
    onSuccess: (updatedUser) => {
      // Update Zustand store
      updateUser(updatedUser);
      // Update React Query cache
      queryClient.setQueryData(queryKeys.userProfile(), updatedUser);
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: queryKeys.users });
    },
    onError: (error) => {
      console.error('Profile update failed:', error);
    },
  });
};

// Hook for password change
export const useChangePassword = () => {
  return useMutation({
    mutationFn: ({ currentPassword, newPassword }: { currentPassword: string; newPassword: string }) =>
      AuthService.changePassword(currentPassword, newPassword),
    onError: (error) => {
      console.error('Password change failed:', error);
    },
  });
};

// Hook for forgot password
export const useForgotPassword = () => {
  return useMutation({
    mutationFn: (email: string) => AuthService.forgotPassword(email),
    onError: (error) => {
      console.error('Forgot password failed:', error);
    },
  });
};

// Hook for reset password
export const useResetPassword = () => {
  return useMutation({
    mutationFn: ({ token, password }: { token: string; password: string }) =>
      AuthService.resetPassword(token, password),
    onError: (error) => {
      console.error('Reset password failed:', error);
    },
  });
};

// Main auth hook that combines all authentication state and actions
export const useAuth = () => {
  const authStore = useAuthStore();
  const { data: user, isLoading: isUserLoading, error: userError } = useCurrentUser();
  const permissions = usePermissions();
  const loginMutation = useLogin();
  const registerMutation = useRegister();
  const logoutMutation = useLogout();
  const updateProfileMutation = useUpdateProfile();
  
  return {
    // User state - prioritize auth store user to maintain consistency
    user: authStore.user || user,
    isAuthenticated: authStore.isAuthenticated,
    isAuthLoading: authStore.isLoading || isUserLoading,
    error: authStore.error || userError,
    
    // Permissions
    ...permissions,
    
    // Actions
    login: loginMutation.mutateAsync,
    register: registerMutation.mutateAsync,
    logout: logoutMutation.mutateAsync,
    updateProfile: updateProfileMutation.mutateAsync,
    clearError: authStore.clearError,
    
    // Mutation states
    isLoggingIn: loginMutation.isPending,
    isRegistering: registerMutation.isPending,
    isLoggingOut: logoutMutation.isPending,
    isUpdatingProfile: updateProfileMutation.isPending,
  };
};