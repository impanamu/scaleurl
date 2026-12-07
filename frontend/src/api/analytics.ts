import { apiClient } from './client';
import {
  AnalyticsOverview,
  ClicksOverTimeResponse,
  TopUrlItem,
} from '../types';

export type AnalyticsTimeRange = '7d' | '30d' | '90d';

export const analyticsApi = {
  // Retrieve global analytics overview (total_urls, total_clicks, and active_links)
  getOverview: async (includeActive: boolean = true): Promise<AnalyticsOverview> => {
    const response = await apiClient.get<AnalyticsOverview>('/analytics/overview', {
      params: { include_active: includeActive },
    });
    return response.data;
  },

  // Retrieve time-series clicks over time for line chart visualization
  getClicksOverTime: async (range: AnalyticsTimeRange = '7d'): Promise<ClicksOverTimeResponse> => {
    const response = await apiClient.get<ClicksOverTimeResponse>('/analytics/clicks-over-time', {
      params: { range },
    });
    return response.data;
  },

  // Retrieve top-performing URLs ranked by click count
  getTopUrls: async (limit: number = 5): Promise<TopUrlItem[]> => {
    const response = await apiClient.get<TopUrlItem[]>('/analytics/top-urls', {
      params: { limit },
    });
    return response.data;
  },
};
