import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, LoginCredentials, RegisterData, UserRoleType } from '../types/auth';
import { AuthService } from '../services/authService';
import { TokenStorage } from '../services/api';

interface AuthState {
  // State
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
  updateUser: (updates: Partial<User>) => void;
  clearError: () => void;
  
  // Role-based helpers
  hasRole: (role: UserRoleType) => boolean;
  hasAnyRole: (roles: UserRoleType[]) => boolean;
  canAccessDashboard: (dashboard: UserRoleType) => boolean;
}

const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // Login action
      login: async (credentials: LoginCredentials) => {
        set({ isLoading: true, error: null });
        
        try {
          const response = await AuthService.login(credentials);
          const { user, accessToken, refreshToken } = response;
          
          // Store tokens using TokenStorage
          TokenStorage.setTokens(accessToken, refreshToken);
          
          // Debug: Verify tokens are stored
          const storedAccessToken = TokenStorage.getAccessToken();
          const storedRefreshToken = TokenStorage.getRefreshToken();
          console.log('Tokens stored:', {
            accessToken: storedAccessToken ? storedAccessToken.substring(0, 20) + '...' : 'none',
            refreshToken: storedRefreshToken ? storedRefreshToken.substring(0, 20) + '...' : 'none',
            user: user?.email
          });
          
          set({
            user,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || error.message || 'Login failed';
          set({
            isLoading: false,
            error: errorMessage,
            isAuthenticated: false,
            user: null,
          });
          throw error;
        }
      },

      // Register action
      register: async (data: RegisterData) => {
        set({ isLoading: true, error: null });
        
        try {
          const response = await AuthService.register(data);
          const { user, accessToken, refreshToken } = response;
          
          // Store tokens using TokenStorage
          TokenStorage.setTokens(accessToken, refreshToken);
          
          set({
            user,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || error.message || 'Registration failed';
          set({
            isLoading: false,
            error: errorMessage,
            isAuthenticated: false,
            user: null,
          });
          throw error;
        }
      },

      // Logout action
      logout: () => {
        // Clear tokens using TokenStorage
        TokenStorage.clearTokens();
        
        // Clear state
        set({
          user: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
        });
        
        // Optional: Call logout endpoint
        AuthService.logout().catch(() => {
          // Ignore errors on logout
        });
      },

      // Refresh token action
      refreshToken: async () => {
        const refreshToken = TokenStorage.getRefreshToken();
        if (!refreshToken) {
          get().logout();
          return;
        }
        
        try {
          const response = await AuthService.refreshToken(refreshToken);
          const { user, accessToken, refreshToken: newRefreshToken } = response;
          
          // Update tokens using TokenStorage
          TokenStorage.setTokens(accessToken, newRefreshToken);
          
          set({
            user,
            isAuthenticated: true,
            error: null,
          });
        } catch (error) {
          get().logout();
          throw error;
        }
      },

      // Update user action
      updateUser: (updates: Partial<User>) => {
        const { user } = get();
        if (user) {
          set({
            user: { ...user, ...updates },
          });
        }
      },

      // Clear error action
      clearError: () => {
        set({ error: null });
      },

      // Role-based helper functions
      hasRole: (role: UserRoleType) => {
        const { user } = get();
        return user?.role === role;
      },

      hasAnyRole: (roles: UserRoleType[]) => {
        const { user } = get();
        return user ? roles.includes(user.role as UserRoleType) : false;
      },

      canAccessDashboard: (dashboard: UserRoleType) => {
        const { user } = get();
        if (!user) return false;
        
        // Super admin can access all dashboards
        if (user.role === 'super_admin') return true;
        
        // Admin can access admin and tech_support dashboards
        if (user.role === 'admin') {
          return ['admin', 'tech_support'].includes(dashboard);
        }
        
        // Others can only access their own dashboard
        return user.role === dashboard;
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

// Initialize auth state from stored token
const initializeAuth = async () => {
  const token = TokenStorage.getAccessToken();
  if (token) {
    try {
      console.log(' Initializing auth with stored token...');
      const user = await AuthService.getCurrentUser();
      
      console.log(' Auth initialization successful:', { 
        email: user.email, 
        role: user.role 
      });
      
      useAuthStore.setState({
        user,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error: any) {
      console.error(' Auth initialization failed:', error);
      
      // Only clear tokens if it's a 401 (unauthorized) error
      // Don't clear on network errors or server errors
      if (error?.response?.status === 401) {
        console.log(' Token expired or invalid, clearing auth state');
        useAuthStore.getState().logout();
      } else {
        console.warn(' Failed to verify token on init, but keeping auth state:', error?.message);
        // Keep the token and set authenticated state based on token presence
        // But don't set user data if we couldn't fetch it
        useAuthStore.setState({
          isAuthenticated: true,
          isLoading: false,
        });
      }
    }
  } else {
    // No token found, ensure we're not in loading state
    useAuthStore.setState({
      isAuthenticated: false,
      isLoading: false,
      user: null,
    });
  }
};

// Auto-initialize on app start
if (typeof window !== 'undefined') {
  initializeAuth();
}

export { useAuthStore, initializeAuth };