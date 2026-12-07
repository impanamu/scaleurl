import React, { useEffect, useState } from 'react';
import { StatCards } from '../components/dashboard/StatCards';
import { ClicksOverTimeChart } from '../components/dashboard/ClicksOverTimeChart';
import { TopPerformingURLs } from '../components/dashboard/TopPerformingURLs';
import { analyticsApi, AnalyticsTimeRange } from '../api/analytics';
import { urlsApi } from '../api/urls';
import {
  AnalyticsOverview,
  ClickDataPoint,
  TopUrlItem,
} from '../types';

export const AnalyticsPage: React.FC = () => {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [chartData, setChartData] = useState<ClickDataPoint[]>([]);
  const [topUrls, setTopUrls] = useState<TopUrlItem[]>([]);
  const [selectedRange, setSelectedRange] = useState<AnalyticsTimeRange>('7d');

  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [isLoadingChart, setIsLoadingChart] = useState(true);
  const [isLoadingTop, setIsLoadingTop] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setIsLoadingStats(true);
        const [ovData, urlsData] = await Promise.all([
          analyticsApi.getOverview(true),
          urlsApi.getUrls(),
        ]);
        const computedActive =
          ovData.active_links !== undefined
            ? ovData.active_links
            : urlsApi.calculateActiveLinks(urlsData);
        setOverview({ ...ovData, active_links: computedActive });
      } finally {
        setIsLoadingStats(false);
      }
    };

    fetchAnalytics();
  }, []);

  const fetchChart = async (range: AnalyticsTimeRange) => {
    try {
      setIsLoadingChart(true);
      const res = await analyticsApi.getClicksOverTime(range);
      setChartData(res.data);
    } finally {
      setIsLoadingChart(false);
    }
  };

  useEffect(() => {
    fetchChart(selectedRange);
  }, [selectedRange]);

  useEffect(() => {
    const fetchTop = async () => {
      try {
        setIsLoadingTop(true);
        const items = await analyticsApi.getTopUrls(5);
        setTopUrls(items);
      } finally {
        setIsLoadingTop(false);
      }
    };
    fetchTop();
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Analytics</h1>
        <p className="text-xs text-slate-500 mt-1">
          Detailed metrics and audience engagement data across all your short links.
        </p>
      </div>

      <StatCards overview={overview} isLoading={isLoadingStats} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8">
          <ClicksOverTimeChart
            data={chartData}
            selectedRange={selectedRange}
            onRangeChange={setSelectedRange}
            isLoading={isLoadingChart}
          />
        </div>
        <div className="lg:col-span-4">
          <TopPerformingURLs items={topUrls} isLoading={isLoadingTop} />
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
