import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getUserDisplayInfo } from '../utils/user';
import { StatCards } from '../components/dashboard/StatCards';
import { ShortenURLCard } from '../components/dashboard/ShortenURLCard';
import { RecentUrlsTable } from '../components/dashboard/RecentUrlsTable';
import { ClicksOverTimeChart } from '../components/dashboard/ClicksOverTimeChart';
import { TopPerformingURLs } from '../components/dashboard/TopPerformingURLs';
import { analyticsApi, AnalyticsTimeRange } from '../api/analytics';
import { urlsApi } from '../api/urls';
import {
  AnalyticsOverview,
  ClickDataPoint,
  ShortURL,
  TopUrlItem,
} from '../types';
import { getErrorMessage } from '../utils/errors';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const userInfo = getUserDisplayInfo(user);

  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [urls, setUrls] = useState<ShortURL[]>([]);
  const [chartData, setChartData] = useState<ClickDataPoint[]>([]);
  const [topUrls, setTopUrls] = useState<TopUrlItem[]>([]);
  const [selectedRange, setSelectedRange] = useState<AnalyticsTimeRange>('7d');

  const [isOverviewLoading, setIsOverviewLoading] = useState(true);
  const [isUrlsLoading, setIsUrlsLoading] = useState(true);
  const [isChartLoading, setIsChartLoading] = useState(true);
  const [isTopUrlsLoading, setIsTopUrlsLoading] = useState(true);
  const [generalError, setGeneralError] = useState<string | null>(null);

  // Load overview and recent URLs
  const loadStatsAndUrls = useCallback(async () => {
    try {
      setIsOverviewLoading(true);
      setIsUrlsLoading(true);
      setGeneralError(null);

      const [overviewData, urlsData] = await Promise.all([
        analyticsApi.getOverview(true),
        urlsApi.getUrls(),
      ]);

      // Calculate active links using actual expiration timestamps if not provided by backend
      const computedActiveLinks =
        overviewData.active_links !== undefined
          ? overviewData.active_links
          : urlsApi.calculateActiveLinks(urlsData);

      setOverview({
        ...overviewData,
        active_links: computedActiveLinks,
      });

      setUrls(urlsData);
    } catch (err) {
      setGeneralError(getErrorMessage(err));
    } finally {
      setIsOverviewLoading(false);
      setIsUrlsLoading(false);
    }
  }, []);

  // Load time-series chart data
  const loadChartData = useCallback(async (range: AnalyticsTimeRange) => {
    try {
      setIsChartLoading(true);
      const res = await analyticsApi.getClicksOverTime(range);
      setChartData(res.data);
    } catch {
      // Keep existing data or empty
    } finally {
      setIsChartLoading(false);
    }
  }, []);

  // Load top-performing URLs
  const loadTopUrls = useCallback(async () => {
    try {
      setIsTopUrlsLoading(true);
      const items = await analyticsApi.getTopUrls(5);
      setTopUrls(items);
    } catch {
      // Fallback: derive top items from URLs if endpoint has temporary delay
    } finally {
      setIsTopUrlsLoading(false);
    }
  }, []);

  // Initial dashboard load
  useEffect(() => {
    loadStatsAndUrls();
    loadChartData(selectedRange);
    loadTopUrls();
  }, [loadStatsAndUrls, loadChartData, loadTopUrls, selectedRange]);

  const handleRangeChange = (newRange: AnalyticsTimeRange) => {
    setSelectedRange(newRange);
    loadChartData(newRange);
  };

  const handleUrlCreated = () => {
    loadStatsAndUrls();
    loadTopUrls();
    loadChartData(selectedRange);
  };

  const handleUrlDeleted = (shortCode: string) => {
    setUrls((prev) => prev.filter((u) => u.short_code !== shortCode));
    loadStatsAndUrls();
    loadTopUrls();
    loadChartData(selectedRange);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Welcome Banner */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          {userInfo.displayName ? `Welcome back, ${userInfo.displayName}!` : 'Welcome back!'}
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Create short links, track their performance, and manage your URLs with ScaleURL.
        </p>
      </div>

      {generalError && (
        <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex justify-between items-center">
          <span>{generalError}</span>
          <button
            type="button"
            onClick={loadStatsAndUrls}
            className="text-xs font-semibold text-red-800 underline ml-3"
          >
            Retry
          </button>
        </div>
      )}

      {/* Main Grid: Left Column and Right Column with balanced desktop proportions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column */}
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col space-y-6">
          {/* Summary Stat Cards */}
          <StatCards overview={overview} isLoading={isOverviewLoading} />

          {/* Shorten a URL Card */}
          <ShortenURLCard onUrlCreated={handleUrlCreated} />

          {/* Recent URLs Table */}
          <RecentUrlsTable
            urls={urls}
            isLoading={isUrlsLoading}
            onUrlDeleted={handleUrlDeleted}
            maxItems={4}
          />
        </div>

        {/* Right Column */}
        <div className="lg:col-span-5 xl:col-span-4 flex flex-col space-y-6">
          {/* Clicks Over Time Chart */}
          <ClicksOverTimeChart
            data={chartData}
            selectedRange={selectedRange}
            onRangeChange={handleRangeChange}
            isLoading={isChartLoading}
          />

          {/* Top Performing URLs */}
          <TopPerformingURLs items={topUrls} isLoading={isTopUrlsLoading} />
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
