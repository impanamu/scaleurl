import React, { useEffect, useState } from 'react';
import { ExternalLink, Search, Trash2 } from 'lucide-react';
import { urlsApi } from '../api/urls';
import { ShortURL } from '../types';
import { PlatformIcon } from '../components/common/PlatformIcon';
import { CopyButton } from '../components/common/CopyButton';
import { formatDate } from '../utils/formatters';
import { getErrorMessage } from '../utils/errors';
import { getFullShortUrl, getShortUrlDisplay } from '../utils/url';

export const MyUrlsPage: React.FC = () => {
  const [urls, setUrls] = useState<ShortURL[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingCode, setDeletingCode] = useState<string | null>(null);

  const fetchUrls = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await urlsApi.getUrls();
      setUrls(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUrls();
  }, []);

  const handleDelete = async (shortCode: string) => {
    if (!window.confirm('Are you sure you want to delete this short URL?')) return;
    try {
      setDeletingCode(shortCode);
      await urlsApi.deleteUrl(shortCode);
      setUrls((prev) => prev.filter((u) => u.short_code !== shortCode));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeletingCode(null);
    }
  };

  const filteredUrls = urls.filter(
    (u) =>
      u.original_url.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.short_code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">My URLs</h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage, inspect, and track all your shortened links.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-64">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search links..."
            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-600"
          />
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs">
          {error}
        </div>
      )}

      {/* URLs Table - Accessible without horizontal overflow on desktop */}
      <div className="bg-surface-card border border-slate-200/70 rounded-2xl shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
        <div className="overflow-x-auto lg:overflow-x-visible">
          <table className="w-full text-left border-collapse table-fixed min-w-[580px] lg:min-w-0">
            <colgroup>
              <col className="w-[36%]" />
              <col className="w-[26%]" />
              <col className="w-[9%]" />
              <col className="w-[11%]" />
              <col className="w-[12%]" />
              <col className="w-[6%]" />
            </colgroup>

            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4 whitespace-nowrap font-semibold">Original Destination</th>
                <th className="py-3 px-3 whitespace-nowrap font-semibold">Short Link</th>
                <th className="py-3 px-3 whitespace-nowrap font-semibold">Clicks</th>
                <th className="py-3 px-3 whitespace-nowrap font-semibold">Status</th>
                <th className="py-3 px-3 whitespace-nowrap font-semibold">Created</th>
                <th className="py-3 px-4 text-right whitespace-nowrap font-semibold">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 text-sm">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-4 px-4">
                      <div className="h-4 bg-slate-100 rounded w-4/5" />
                    </td>
                    <td className="py-4 px-3">
                      <div className="h-6 bg-slate-100 rounded-lg w-full max-w-[120px]" />
                    </td>
                    <td className="py-4 px-3">
                      <div className="h-4 bg-slate-100 rounded w-8" />
                    </td>
                    <td className="py-4 px-3">
                      <div className="h-4 bg-slate-100 rounded w-16" />
                    </td>
                    <td className="py-4 px-3">
                      <div className="h-4 bg-slate-100 rounded w-20" />
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="h-4 bg-slate-100 rounded w-8 ml-auto" />
                    </td>
                  </tr>
                ))
              ) : filteredUrls.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500 text-xs">
                    {searchTerm ? 'No matching URLs found.' : 'No URLs created yet.'}
                  </td>
                </tr>
              ) : (
                filteredUrls.map((url) => {
                  const isActive = urlsApi.isUrlActive(url);
                  const shortDisplay = getShortUrlDisplay(url.short_code, url.short_url);
                  const fullShortUrl = getFullShortUrl(url.short_code, url.short_url);

                  return (
                    <tr key={url.id} className="hover:bg-slate-50/60 transition-colors">
                      {/* Original URL with Domain Icon and Tooltip */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-2.5 min-w-0 pr-2">
                          <PlatformIcon url={url.original_url} className="w-4 h-4 flex-shrink-0" />
                          <a
                            href={url.original_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-slate-700 hover:text-brand-800 truncate font-normal hover:underline"
                            title={url.original_url}
                          >
                            {url.original_url}
                          </a>
                        </div>
                      </td>

                      {/* Short URL with Direct Link & Copy Button */}
                      <td className="py-3.5 px-3">
                        <div
                          className="inline-flex max-w-full items-center space-x-1.5 px-2.5 py-1 bg-brand-50/70 hover:bg-brand-50 border border-brand-100/90 rounded-lg text-xs font-mono text-brand-900 transition-colors"
                          title={`Full URL: ${fullShortUrl}`}
                        >
                          <a
                            href={fullShortUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="truncate hover:underline text-brand-900"
                            title={`Open link: ${fullShortUrl}`}
                          >
                            {shortDisplay}
                          </a>
                          <CopyButton textToCopy={fullShortUrl} />
                        </div>
                      </td>

                      {/* Clicks */}
                      <td className="py-3.5 px-3 font-semibold text-xs text-slate-800">
                        {url.total_clicks ?? 0}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-3">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${
                            isActive
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}
                        >
                          {isActive ? 'Active' : 'Expired'}
                        </span>
                      </td>

                      {/* Created At */}
                      <td className="py-3.5 px-3 text-xs text-slate-500 whitespace-nowrap">
                        {formatDate(url.created_at)}
                      </td>

                      {/* Action buttons */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <a
                            href={fullShortUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 text-slate-400 hover:text-slate-700 rounded transition-colors"
                            title="Visit Link"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDelete(url.short_code)}
                            disabled={deletingCode === url.short_code}
                            className="p-1 text-slate-400 hover:text-red-600 rounded transition-colors"
                            title="Delete Link"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MyUrlsPage;
