import React from 'react';
import { Link2, MousePointerClick, Zap } from 'lucide-react';
import { AnalyticsOverview } from '../../types';
import { formatNumber } from '../../utils/formatters';

interface StatCardsProps {
  overview: AnalyticsOverview | null;
  isLoading: boolean;
  error?: string | null;
}

export const StatCards: React.FC<StatCardsProps> = ({ overview, isLoading }) => {
  const cards = [
    {
      label: 'Total URLs',
      value: overview?.total_urls ?? 0,
      icon: Link2,
      iconRotate: 'rotate-[-45deg]',
    },
    {
      label: 'Total Clicks',
      value: overview?.total_clicks ?? 0,
      icon: MousePointerClick,
      iconRotate: '',
    },
    {
      label: 'Active Links',
      value: overview?.active_links ?? 0,
      icon: Zap,
      iconRotate: '',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4 lg:gap-4.5">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="bg-surface-card border border-slate-200/70 rounded-2xl p-4 sm:p-4.5 xl:p-5 flex items-center space-x-3.5 xl:space-x-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] min-w-0"
          >
            {/* Mint Green Icon Container */}
            <div className="w-11 h-11 xl:w-12 xl:h-12 rounded-xl bg-brand-50 flex items-center justify-center flex-shrink-0 text-brand-600">
              <Icon className={`w-5 h-5 stroke-[2] ${card.iconRotate}`} />
            </div>

            {/* Stat Label & Value */}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-slate-500 tracking-tight whitespace-nowrap">
                {card.label}
              </p>
              {isLoading ? (
                <div className="h-7 w-16 bg-slate-100 animate-pulse rounded mt-1" />
              ) : (
                <p className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight leading-tight truncate">
                  {formatNumber(card.value)}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StatCards;
