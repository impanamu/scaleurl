import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, MoreVertical, Trash2 } from 'lucide-react';
import { ShortURL } from '../../types';
import { PlatformIcon } from '../common/PlatformIcon';
import { CopyButton } from '../common/CopyButton';
import { formatDate } from '../../utils/formatters';
import { urlsApi } from '../../api/urls';
import { getErrorMessage } from '../../utils/errors';
import { getFullShortUrl, getShortUrlDisplay } from '../../utils/url';

interface RecentUrlsTableProps {
  urls: ShortURL[];
  isLoading: boolean;
  onUrlDeleted: (shortCode: string) => void;
  maxItems?: number;
}

export const RecentUrlsTable: React.FC<RecentUrlsTableProps> = ({
  urls,
  isLoading,
  onUrlDeleted,
  maxItems = 4,
}) => {
  const [activeMenuCode, setActiveMenuCode] = useState<string | null>(null);
  const [deletingCode, setDeletingCode] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setActiveMenuCode(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleDelete = async (shortCode: string) => {
    setActiveMenuCode(null);
    setDeleteError(null);
    try {
      setDeletingCode(shortCode);
      await urlsApi.deleteUrl(shortCode);
      onUrlDeleted(shortCode);
    } catch (err) {
      setDeleteError(getErrorMessage(err));
    } finally {
      setDeletingCode(null);
    }
  };

  const displayedUrls = maxItems ? urls.slice(0, maxItems) : urls;

  return (
    <div className="bg-surface-card border border-slate-200/70 rounded-2xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      {/* Card Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-bold text-slate-900 tracking-tight">Recent URLs</h2>
        <Link
          to="/urls"
          className="text-xs font-semibold text-brand-800 hover:text-brand-950 flex items-center space-x-1 group transition-colors"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      {deleteError && (
        <div className="mb-3 p-2.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs">
          {deleteError}
        </div>
      )}

      {/* Table Container - Fits desktop width without requiring horizontal scroll */}
      <div className="overflow-x-auto lg:overflow-x-visible">
        <table className="w-full text-left border-collapse table-fixed min-w-[520px] lg:min-w-0">
          <colgroup>
            <col className="w-[40%]" />
            <col className="w-[28%]" />
            <col className="w-[10%]" />
            <col className="w-[16%]" />
            <col className="w-[6%]" />
          </colgroup>

          <thead>
            <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              <th className="py-2.5 pr-2 pl-1 font-semibold whitespace-nowrap">Original URL</th>
              <th className="py-2.5 px-2 font-semibold whitespace-nowrap">Short URL</th>
              <th className="py-2.5 px-2 font-semibold whitespace-nowrap">Clicks</th>
              <th className="py-2.5 px-2 font-semibold whitespace-nowrap">Created At</th>
              <th className="py-2.5 pl-2 pr-1 text-right font-semibold whitespace-nowrap">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-sm">
            {isLoading ? (
              // Loading Skeleton Rows
              Array.from({ length: 4 }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td className="py-3.5 pr-2 pl-1">
                    <div className="h-4 bg-slate-100 rounded w-4/5" />
                  </td>
                  <td className="py-3.5 px-2">
                    <div className="h-6 bg-slate-100 rounded-lg w-full max-w-[130px]" />
                  </td>
                  <td className="py-3.5 px-2">
                    <div className="h-4 bg-slate-100 rounded w-6" />
                  </td>
                  <td className="py-3.5 px-2">
                    <div className="h-4 bg-slate-100 rounded w-16" />
                  </td>
                  <td className="py-3.5 pl-2 pr-1 text-right">
                    <div className="h-4 bg-slate-100 rounded w-4 ml-auto" />
                  </td>
                </tr>
              ))
            ) : displayedUrls.length === 0 ? (
              // Empty State
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-500 text-xs">
                  No URLs created yet. Shorten your first link above!
                </td>
              </tr>
            ) : (
              // Actual URL Rows
              displayedUrls.map((url) => {
                const shortDisplay = getShortUrlDisplay(url.short_code, url.short_url);
                const fullShortUrl = getFullShortUrl(url.short_code, url.short_url);

                return (
                  <tr
                    key={url.id}
                    className="hover:bg-slate-50/60 transition-colors group"
                  >
                    {/* Original URL with Domain Icon & Full Tooltip */}
                    <td className="py-3.5 pr-2 pl-1">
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

                    {/* Short URL Pill with Direct Access & Copy Button */}
                    <td className="py-3.5 px-2">
                      <div
                        className="inline-flex max-w-full items-center space-x-1.5 px-2.5 py-1 bg-brand-50/70 hover:bg-brand-50 border border-brand-100/90 rounded-lg text-xs font-mono text-brand-900 transition-colors"
                        title={`Full URL: ${fullShortUrl}`}
                      >
                        <a
                          href={fullShortUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="truncate hover:underline text-brand-900 focus:outline-none"
                          title={`Open link: ${fullShortUrl}`}
                        >
                          {shortDisplay}
                        </a>
                        <CopyButton textToCopy={fullShortUrl} />
                      </div>
                    </td>

                    {/* Clicks */}
                    <td className="py-3.5 px-2">
                      <span className="text-xs font-semibold text-slate-800">
                        {url.total_clicks ?? 0}
                      </span>
                    </td>

                    {/* Created At */}
                    <td className="py-3.5 px-2 text-xs text-slate-500 whitespace-nowrap">
                      {formatDate(url.created_at)}
                    </td>

                    {/* Actions Menu */}
                    <td className="py-3.5 pl-2 pr-1 text-right relative">
                      <div className="inline-block text-left" ref={activeMenuCode === url.short_code ? menuRef : null}>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveMenuCode(
                              activeMenuCode === url.short_code ? null : url.short_code
                            )
                          }
                          disabled={deletingCode === url.short_code}
                          className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                          aria-label="Actions"
                          title="Options"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>

                        {/* Dropdown Menu */}
                        {activeMenuCode === url.short_code && (
                          <div className="absolute right-0 mt-1 w-36 bg-surface-card border border-surface-border rounded-xl shadow-lg py-1 z-20 text-xs animate-in fade-in zoom-in-95 duration-100">
                            <a
                              href={fullShortUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center px-3 py-2 text-slate-700 hover:bg-slate-50 space-x-2"
                              onClick={() => setActiveMenuCode(null)}
                            >
                              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                              <span>Visit Link</span>
                            </a>
                            <button
                              type="button"
                              onClick={() => handleDelete(url.short_code)}
                              className="w-full flex items-center px-3 py-2 text-red-600 hover:bg-red-50 space-x-2 text-left"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-red-500" />
                              <span>Delete</span>
                            </button>
                          </div>
                        )}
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
  );
};

export default RecentUrlsTable;
