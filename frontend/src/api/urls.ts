import { apiClient } from './client';
import {
  DeleteURLResponse,
  ShortURL,
  URLAnalyticsResponse,
  URLCreateRequest,
} from '../types';

export const urlsApi = {
  // Create short URL (supports original_url and optional expires_at)
  createUrl: async (payload: URLCreateRequest): Promise<ShortURL> => {
    const response = await apiClient.post<ShortURL>('/urls', payload);
    return response.data;
  },

  // List all URLs for the authenticated user, aggregated with total_clicks in a single query (No N+1)
  getUrls: async (): Promise<ShortURL[]> => {
    const response = await apiClient.get<ShortURL[]>('/urls');
    return response.data;
  },

  // Retrieve single URL metadata by short code
  getUrlByCode: async (shortCode: string): Promise<ShortURL> => {
    const response = await apiClient.get<ShortURL>(`/urls/${shortCode}`);
    return response.data;
  },

  // Retrieve individual URL click analytics
  getUrlAnalytics: async (shortCode: string): Promise<URLAnalyticsResponse> => {
    const response = await apiClient.get<URLAnalyticsResponse>(`/urls/${shortCode}/analytics`);
    return response.data;
  },

  // Delete short URL by code
  deleteUrl: async (shortCode: string): Promise<DeleteURLResponse> => {
    const response = await apiClient.delete<DeleteURLResponse>(`/urls/${shortCode}`);
    return response.data;
  },

  // Helper: check if a URL is currently active based on its expires_at timestamp
  isUrlActive: (url: ShortURL): boolean => {
    if (!url.expires_at) return true;
    return new Date(url.expires_at) > new Date();
  },

  // Helper: calculate total active links from URL list using actual expiration timestamps
  calculateActiveLinks: (urls: ShortURL[]): number => {
    const now = new Date();
    return urls.filter((url) => {
      if (!url.expires_at) return true;
      return new Date(url.expires_at) > now;
    }).length;
  },
};
