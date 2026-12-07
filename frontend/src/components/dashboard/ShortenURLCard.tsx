import React, { useState } from 'react';
import { Check, Copy, Link2 } from 'lucide-react';
import { urlsApi } from '../../api/urls';
import { ShortURL } from '../../types';
import { getErrorMessage } from '../../utils/errors';
import { getFullShortUrl, getShortUrlDisplay } from '../../utils/url';

interface ShortenURLCardProps {
  onUrlCreated: (newUrl: ShortURL) => void;
}

export const ShortenURLCard: React.FC<ShortenURLCardProps> = ({ onUrlCreated }) => {
  const [originalUrl, setOriginalUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastCreated, setLastCreated] = useState<ShortURL | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    let trimmed = originalUrl.trim();
    if (!trimmed) {
      setError('Please enter a valid URL.');
      return;
    }

    if (!/^https?:\/\//i.test(trimmed)) {
      trimmed = `https://${trimmed}`;
    }

    try {
      setIsLoading(true);
      const created = await urlsApi.createUrl({ original_url: trimmed });
      setLastCreated(created);
      setOriginalUrl('');
      onUrlCreated(created);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!lastCreated) return;
    const fullUrl = getFullShortUrl(lastCreated.short_code, lastCreated.short_url);
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="bg-surface-card border border-slate-200/70 rounded-2xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      <h2 className="text-base font-bold text-slate-900 tracking-tight">Shorten a URL</h2>
      <p className="text-xs text-slate-500 mt-0.5">
        Paste a long URL to create a short, shareable link.
      </p>

      {error && (
        <div className="mt-3 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Link2 className="w-4 h-4 rotate-[-45deg]" />
          </div>
          <input
            type="text"
            value={originalUrl}
            onChange={(e) => {
              setOriginalUrl(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Enter a long URL (e.g., https://example.com/very/long/url)"
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-transparent transition-all"
            disabled={isLoading}
          />
        </div>

        <button
          type="submit"
          disabled={isLoading || !originalUrl.trim()}
          className="bg-[#0d5435] hover:bg-[#093e27] text-white font-medium text-sm px-6 py-2.5 rounded-xl transition-colors disabled:opacity-50 whitespace-nowrap flex items-center justify-center min-w-[120px]"
        >
          {isLoading ? (
            <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
          ) : (
            'Shorten URL'
          )}
        </button>
      </form>

      {/* Success Banner when a link was just created */}
      {lastCreated && (
        <div className="mt-4 p-3 bg-brand-50/70 border border-brand-100 rounded-xl flex items-center justify-between text-xs animate-in fade-in duration-200">
          <div className="flex items-center space-x-2 min-w-0 pr-3">
            <span className="text-brand-800 font-medium">Link created:</span>
            <a
              href={getFullShortUrl(lastCreated.short_code, lastCreated.short_url)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand-900 truncate hover:underline"
              title={`Open link: ${getFullShortUrl(lastCreated.short_code, lastCreated.short_url)}`}
            >
              {getShortUrlDisplay(lastCreated.short_code, lastCreated.short_url)}
            </a>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center space-x-1 px-2.5 py-1 bg-white border border-brand-200 rounded-lg text-brand-800 hover:bg-brand-100/50 font-medium transition-colors flex-shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-brand-600" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default ShortenURLCard;
