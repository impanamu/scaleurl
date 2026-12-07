import { apiClient } from './client';
import {
  TokenResponse,
  UserLoginRequest,
  UserProfileResponse,
  UserRegisterRequest,
  UserResponse,
} from '../types';

export const authApi = {
  register: async (payload: UserRegisterRequest): Promise<UserResponse> => {
    const response = await apiClient.post<UserResponse>('/auth/register', payload);
    return response.data;
  },

  login: async (payload: UserLoginRequest): Promise<TokenResponse> => {
    const response = await apiClient.post<TokenResponse>('/auth/login', payload);
    return response.data;
  },

  getMe: async (): Promise<UserProfileResponse> => {
    const response = await apiClient.get<UserProfileResponse>('/auth/me');
    return response.data;
  },
};
