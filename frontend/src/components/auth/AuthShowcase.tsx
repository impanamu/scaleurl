import React from 'react';
import { ArrowUpRight, BarChart2, Copy, Link2, Shield, Zap } from 'lucide-react';

export const AuthShowcase: React.FC = () => {
  return (
    <div className="h-full w-full bg-slate-50/60 border-l border-slate-200/80 p-8 xl:p-12 flex flex-col justify-between overflow-hidden select-none">
      {/* Top Header Badge & Tagline */}
      <div>
        <div className="inline-flex items-center space-x-2 px-3 py-1 bg-emerald-50 border border-emerald-200/80 rounded-full text-emerald-800 text-xs font-semibold tracking-wide">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>ScaleURL Platform Preview</span>
        </div>

        <h2 className="text-2xl xl:text-3xl font-bold text-slate-900 tracking-tight mt-4 leading-tight">
          Modern link infrastructure with real-time analytics.
        </h2>
        <p className="text-xs xl:text-sm text-slate-500 mt-2 max-w-md leading-relaxed">
          Create branded short links, monitor engagement as it happens, and inspect aggregated performance metrics effortlessly.
        </p>
      </div>

      {/* Centerpiece: Miniature Dashboard Showcase Card */}
      <div className="my-8 space-y-4 max-w-lg w-full mx-auto">
        {/* Mock Shortening Widget */}
        <div className="bg-surface-card border border-slate-200/90 rounded-2xl p-5 shadow-[0_4px_16px_rgba(0,0,0,0.04)] space-y-3.5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center space-x-2">
              <div className="w-2.5 h-2.5 rounded-full bg-slate-200" />
              <div className="w-2.5 h-2.5 rounded-full bg-slate-200" />
              <div className="w-2.5 h-2.5 rounded-full bg-slate-200" />
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider ml-1">
                Shorten a URL
              </span>
            </div>
            <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
              Interactive Preview
            </span>
          </div>

          <div className="flex items-center space-x-2 bg-slate-50/80 border border-slate-200 rounded-xl px-3 py-2 text-xs">
            <Link2 className="w-4 h-4 text-slate-400 rotate-[-45deg] flex-shrink-0" />
            <span className="text-slate-600 truncate flex-1 font-mono text-[11px]">
              https://github.com/impana/scaleurl-api/v1...
            </span>
            <span className="bg-[#0d5435] text-white text-[11px] font-medium px-2.5 py-1 rounded-lg flex-shrink-0">
              Shorten
            </span>
          </div>

          {/* Generated Result Pill */}
          <div className="p-2.5 bg-brand-50/70 border border-brand-100 rounded-xl flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2 min-w-0 pr-2">
              <span className="text-brand-800 font-medium text-[11px]">Generated:</span>
              <span className="font-mono font-semibold text-brand-900 text-xs">scaleurl.com/a8K2</span>
            </div>
            <div className="inline-flex items-center space-x-1 px-2 py-0.5 bg-white border border-brand-200 rounded-md text-brand-800 text-[10px] font-medium">
              <Copy className="w-3 h-3 text-brand-600" />
              <span>Copy</span>
            </div>
          </div>
        </div>

        {/* Mock Analytics Chart Card */}
        <div className="bg-surface-card border border-slate-200/90 rounded-2xl p-5 shadow-[0_4px_16px_rgba(0,0,0,0.04)] space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-900 tracking-tight">
                Click Performance Trend
              </p>
              <p className="text-[10px] text-slate-400">Sample preview data</p>
            </div>
            <div className="flex items-center space-x-1 text-emerald-700 text-xs font-semibold bg-emerald-50 px-2 py-0.5 rounded-md">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>Active</span>
            </div>
          </div>

          {/* SVG Vector Sparkline in Emerald palette */}
          <div className="h-20 w-full pt-1">
            <svg viewBox="0 0 320 70" className="w-full h-full overflow-visible" preserveAspectRatio="none">
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#059669" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#059669" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path
                d="M0,58 Q40,50 80,42 T160,35 T240,20 T320,8 L320,70 L0,70 Z"
                fill="url(#chartGradient)"
              />
              <path
                d="M0,58 Q40,50 80,42 T160,35 T240,20 T320,8"
                fill="none"
                stroke="#059669"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="80" cy="42" r="3.5" fill="#059669" stroke="#ffffff" strokeWidth="2" />
              <circle cx="160" cy="35" r="3.5" fill="#059669" stroke="#ffffff" strokeWidth="2" />
              <circle cx="240" cy="20" r="3.5" fill="#059669" stroke="#ffffff" strokeWidth="2" />
              <circle cx="320" cy="8" r="4.5" fill="#047857" stroke="#ffffff" strokeWidth="2" />
            </svg>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-[11px]">
            <div>
              <p className="text-slate-400 text-[10px]">Sample Clicks</p>
              <p className="font-bold text-slate-800">120 clicks</p>
            </div>
            <div>
              <p className="text-slate-400 text-[10px]">Time Range</p>
              <p className="font-bold text-slate-800">Last 7 days</p>
            </div>
            <div>
              <p className="text-slate-400 text-[10px]">Cache Engine</p>
              <p className="font-bold text-slate-800">Redis</p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Feature Badges */}
      <div className="pt-4 border-t border-slate-200/60 grid grid-cols-3 gap-3 text-xs text-slate-600">
        <div className="flex items-center space-x-2">
          <Zap className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span className="font-medium text-[11px] xl:text-xs">Fast redirects</span>
        </div>
        <div className="flex items-center space-x-2">
          <BarChart2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span className="font-medium text-[11px] xl:text-xs">Real-time metrics</span>
        </div>
        <div className="flex items-center space-x-2">
          <Shield className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span className="font-medium text-[11px] xl:text-xs">Secure JWT auth</span>
        </div>
      </div>
    </div>
  );
};

export default AuthShowcase;
