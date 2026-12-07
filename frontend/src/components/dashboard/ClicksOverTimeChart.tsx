import React from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChevronDown } from 'lucide-react';
import { AnalyticsTimeRange } from '../../api/analytics';
import { ClickDataPoint } from '../../types';

interface ClicksOverTimeChartProps {
  data: ClickDataPoint[];
  selectedRange: AnalyticsTimeRange;
  onRangeChange: (range: AnalyticsTimeRange) => void;
  isLoading: boolean;
}

export const ClicksOverTimeChart: React.FC<ClicksOverTimeChartProps> = ({
  data,
  selectedRange,
  onRangeChange,
  isLoading,
}) => {
  return (
    <div className="bg-surface-card border border-slate-200/70 rounded-2xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col justify-between">
      {/* Chart Header - Prevents title from wrapping */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2 className="text-base font-bold text-slate-900 tracking-tight whitespace-nowrap">
          Clicks Over Time
        </h2>

        {/* Time Range Dropdown */}
        <div className="relative inline-block flex-shrink-0">
          <select
            value={selectedRange}
            onChange={(e) => onRangeChange(e.target.value as AnalyticsTimeRange)}
            className="appearance-none bg-white border border-slate-200 rounded-lg pl-2.5 pr-7 py-1 text-xs font-medium text-slate-700 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-600 transition-colors cursor-pointer whitespace-nowrap"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-1.5 text-slate-500">
            <ChevronDown className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>

      {/* Chart Area */}
      <div className="h-[210px] w-full">
        {isLoading ? (
          <div className="h-full flex items-center justify-center">
            <div className="w-6 h-6 border-2 border-brand-200 border-t-brand-700 rounded-full animate-spin" />
          </div>
        ) : data.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-slate-400">
            No click data recorded yet.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 12, right: 12, left: -22, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#f1f5f9"
              />
              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                dy={6}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                allowDecimals={false}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const point = payload[0].payload as ClickDataPoint;
                    return (
                      <div className="bg-slate-900 text-white rounded-lg px-2.5 py-1.5 text-xs shadow-md">
                        <p className="font-medium text-slate-300">{point.date}</p>
                        <p className="font-bold text-white text-sm">
                          {point.clicks} {point.clicks === 1 ? 'click' : 'clicks'}
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Line
                type="monotone"
                dataKey="clicks"
                stroke="#059669"
                strokeWidth={2.2}
                dot={{
                  fill: '#059669',
                  r: 3.5,
                  strokeWidth: 0,
                }}
                activeDot={{
                  fill: '#047857',
                  r: 5,
                  strokeWidth: 2,
                  stroke: '#ffffff',
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

export default ClicksOverTimeChart;
