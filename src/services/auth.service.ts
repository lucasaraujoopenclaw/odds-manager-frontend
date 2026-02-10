import { apiClient } from './api';
import type { User, AuthResponse, LoginCredentials, RegisterData, UserProfile, ApiResponse } from '@/types';

export class AuthService {
  /**
   * Login user with credentials
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Login failed');
    }

    // Store tokens
    apiClient.setToken(response.data.token);
    apiClient.setRefreshToken(response.data.refreshToken);

    return response.data;
  }

  /**
   * Register new user
   */
  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/register', data);
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Registration failed');
    }

    // Store tokens
    apiClient.setToken(response.data.token);
    apiClient.setRefreshToken(response.data.refreshToken);

    return response.data;
  }

  /**
   * Logout user
   */
  async logout(): Promise<void> {
    try {
      // Call logout endpoint to invalidate token on server (if implemented)
      await apiClient.post('/auth/logout');
    } catch (error) {
      // Even if server logout fails, clear local tokens
      console.warn('Server logout failed:', error);
    } finally {
      // Clear local tokens
      apiClient.clearTokens();
    }
  }

  /**
   * Get current user profile
   */
  async getProfile(): Promise<UserProfile> {
    const response = await apiClient.get<{ user: User; wallet: any }>('/auth/me');
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to get user profile');
    }

    return {
      ...response.data.user,
      wallet: response.data.wallet
    };
  }

  /**
   * Update user profile
   */
  async updateProfile(data: Partial<User>): Promise<User> {
    const response = await apiClient.put<{ user: User }>('/auth/profile', data);
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to update profile');
    }

    return response.data.user;
  }

  /**
   * Change password
   */
  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    const response = await apiClient.put('/auth/change-password', {
      currentPassword,
      newPassword
    });
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to change password');
    }
  }

  /**
   * Request password reset
   */
  async requestPasswordReset(email: string): Promise<void> {
    const response = await apiClient.post('/auth/request-password-reset', { email });
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to request password reset');
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(): Promise<string> {
    const refreshToken = apiClient.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await apiClient.post<{ token: string; refreshToken: string }>('/auth/refresh-token', {
      refreshToken
    });
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Token refresh failed');
    }

    // Update stored tokens
    apiClient.setToken(response.data.token);
    if (response.data.refreshToken) {
      apiClient.setRefreshToken(response.data.refreshToken);
    }

    return response.data.token;
  }

  /**
   * Validate current token
   */
  async validateToken(): Promise<boolean> {
    try {
      const response = await apiClient.get('/auth/validate');
      return response.success;
    } catch {
      return false;
    }
  }

  /**
   * Get user activity summary
   */
  async getActivitySummary(): Promise<any> {
    const response = await apiClient.get('/auth/activity');
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to get activity summary');
    }

    return response.data;
  }

  /**
   * Deactivate user account
   */
  async deactivateAccount(password: string): Promise<void> {
    const response = await apiClient.delete('/auth/deactivate', {
      data: { password }
    });
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to deactivate account');
    }

    // Clear tokens after successful deactivation
    apiClient.clearTokens();
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return apiClient.isAuthenticated();
  }

  /**
   * Get current token (for debugging or external use)
   */
  getCurrentToken(): string | null {
    return apiClient.getToken();
  }

  /**
   * Manually set tokens (for testing or SSO integration)
   */
  setTokens(token: string, refreshToken: string): void {
    apiClient.setToken(token);
    apiClient.setRefreshToken(refreshToken);
  }

  /**
   * Clear all authentication data
   */
  clearAuth(): void {
    apiClient.clearTokens();
  }

  /**
   * Get token expiration info (if JWT parsing is needed)
   */
  getTokenInfo(): { isExpired: boolean; expiresAt?: Date } {
    const token = apiClient.getToken();
    if (!token) {
      return { isExpired: true };
    }

    try {
      // Parse JWT token (basic parsing, not verification)
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expiresAt = new Date(payload.exp * 1000);
      const isExpired = Date.now() >= payload.exp * 1000;

      return { isExpired, expiresAt };
    } catch {
      // If token parsing fails, assume it's expired
      return { isExpired: true };
    }
  }

  /**
   * Auto-refresh token if it's about to expire
   */
  async ensureValidToken(): Promise<void> {
    const tokenInfo = this.getTokenInfo();
    
    if (tokenInfo.isExpired) {
      await this.refreshToken();
    } else if (tokenInfo.expiresAt) {
      // Refresh if token expires in the next 5 minutes
      const fiveMinutesFromNow = Date.now() + (5 * 60 * 1000);
      if (tokenInfo.expiresAt.getTime() <= fiveMinutesFromNow) {
        try {
          await this.refreshToken();
        } catch (error) {
          console.warn('Token refresh failed:', error);
          // Don't throw here, let the actual API call handle the expired token
        }
      }
    }
  }
}

// Create and export a singleton instance
export const authService = new AuthService();

// Export the class for testing
export default AuthService;