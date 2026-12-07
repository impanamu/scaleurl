import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  AUTH_EXPIRED_EVENT,
  clearStoredToken,
  getStoredToken,
  setStoredToken,
} from '../api/client';
import { authApi } from '../api/auth';
import {
  UserLoginRequest,
  UserProfileResponse,
  UserRegisterRequest,
  UserResponse,
} from '../types';
import { getErrorMessage } from '../utils/errors';

export interface AuthContextType {
  user: UserProfileResponse | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (credentials: UserLoginRequest) => Promise<UserProfileResponse>;
  register: (credentials: UserRegisterRequest) => Promise<UserResponse>;
  registerAndLogin: (credentials: UserRegisterRequest) => Promise<UserProfileResponse>;
  logout: () => void;
  refreshUser: () => Promise<UserProfileResponse | null>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(getStoredToken());
  const [user, setUser] = useState<UserProfileResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const logout = useCallback(() => {
    clearStoredToken();
    setToken(null);
    setUser(null);
    setError(null);
  }, []);

  const fetchCurrentUser = useCallback(async (): Promise<UserProfileResponse | null> => {
    try {
      const profile = await authApi.getMe();
      setUser(profile);
      return profile;
    } catch (err) {
      logout();
      return null;
    }
  }, [logout]);

  // Initial authentication check on application mount
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = getStoredToken();
      if (storedToken) {
        setToken(storedToken);
        await fetchCurrentUser();
      }
      setIsLoading(false);
    };

    initializeAuth();
  }, [fetchCurrentUser]);

  // Listen for 401 auth-expired events dispatched by Axios interceptor
  useEffect(() => {
    const handleAuthExpired = () => {
      logout();
    };

    window.addEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired);
    return () => {
      window.removeEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired);
    };
  }, [logout]);

  const login = useCallback(
    async (credentials: UserLoginRequest): Promise<UserProfileResponse> => {
      setIsLoading(true);
      setError(null);
      try {
        const tokenResponse = await authApi.login(credentials);
        setStoredToken(tokenResponse.access_token);
        setToken(tokenResponse.access_token);

        const profile = await authApi.getMe();
        setUser(profile);
        return profile;
      } catch (err) {
        const message = getErrorMessage(err);
        setError(message);
        logout();
        throw new Error(message);
      } finally {
        setIsLoading(false);
      }
    },
    [logout]
  );

  const register = useCallback(
    async (credentials: UserRegisterRequest): Promise<UserResponse> => {
      setIsLoading(true);
      setError(null);
      try {
        const userResponse = await authApi.register(credentials);
        return userResponse;
      } catch (err) {
        const message = getErrorMessage(err);
        setError(message);
        throw new Error(message);
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const registerAndLogin = useCallback(
    async (credentials: UserRegisterRequest): Promise<UserProfileResponse> => {
      await register(credentials);
      return login({
        email: credentials.email,
        password: credentials.password,
      });
    },
    [register, login]
  );

  const refreshUser = useCallback(async (): Promise<UserProfileResponse | null> => {
    if (!token) return null;
    return fetchCurrentUser();
  }, [token, fetchCurrentUser]);

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      isLoading,
      error,
      login,
      register,
      registerAndLogin,
      logout,
      refreshUser,
      clearError,
    }),
    [user, token, isLoading, error, login, register, registerAndLogin, logout, refreshUser, clearError]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
