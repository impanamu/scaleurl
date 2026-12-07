import React from 'react';
import { TopUrlItem } from '../../types';
import { PlatformIcon } from '../common/PlatformIcon';
import { getFullShortUrl, getShortUrlDisplay } from '../../utils/url';

interface TopPerformingURLsProps {
  items: TopUrlItem[];
  isLoading: boolean;
}

export const TopPerformingURLs: React.FC<TopPerformingURLsProps> = ({ items, isLoading }) => {
  const maxClicks = Math.max(...items.map((i) => i.total_clicks), 1);

  return (
    <div className="bg-surface-card border border-slate-200/70 rounded-2xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      <h2 className="text-base font-bold text-slate-900 tracking-tight mb-4">
        Top Performing URLs
      </h2>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="animate-pulse space-y-2">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-slate-100 rounded" />
                  <div className="w-28 h-3.5 bg-slate-100 rounded" />
                </div>
                <div className="w-12 h-3.5 bg-slate-100 rounded" />
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="text-xs text-slate-500 py-6 text-center">
          No URL clicks recorded yet.
        </p>
      ) : (
        <div className="space-y-4">
          {items.slice(0, 3).map((item) => {
            const shortDisplay = getShortUrlDisplay(item.short_code, item.short_url);
            const fullShortUrl = getFullShortUrl(item.short_code, item.short_url);
            const percentage = Math.min(
              100,
              Math.max(6, Math.round((item.total_clicks / maxClicks) * 100))
            );

            return (
              <div key={item.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-2 min-w-0 pr-2">
                    <PlatformIcon url={item.original_url} className="w-4 h-4 flex-shrink-0" />
                    <a
                      href={fullShortUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-slate-800 hover:text-brand-900 truncate hover:underline"
                      title={`Open link: ${fullShortUrl}`}
                    >
                      {shortDisplay}
                    </a>
                  </div>
                  <span className="text-slate-600 font-medium whitespace-nowrap">
                    {item.total_clicks} {item.total_clicks === 1 ? 'click' : 'clicks'}
                  </span>
                </div>

                {/* Relative progress bar */}
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#0d5435] rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TopPerformingURLs;
