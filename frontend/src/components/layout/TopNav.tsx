import React, { useState, useRef, useEffect } from 'react';
import { Bell, Check, ChevronDown, Info, LogOut, Settings, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getUserDisplayInfo } from '../../utils/user';
import { Link } from 'react-router-dom';

export const TopNav: React.FC = () => {
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [hasUnread, setHasUnread] = useState(true);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const userInfo = getUserDisplayInfo(user);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (dropdownRef.current && !dropdownRef.current.contains(target)) {
        setDropdownOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(target)) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleOpenNotifications = () => {
    setNotificationsOpen(!notificationsOpen);
    setDropdownOpen(false);
  };

  const handleMarkAllRead = () => {
    setHasUnread(false);
  };

  return (
    <header className="h-16 px-6 lg:px-8 bg-surface-ground flex items-center justify-end border-b border-transparent">
      <div className="flex items-center space-x-4">
        {/* Interactive Notification Bell */}
        <div className="relative" ref={notificationsRef}>
          <button
            type="button"
            onClick={handleOpenNotifications}
            className="p-1.5 text-slate-500 hover:text-slate-800 transition-colors rounded-full hover:bg-slate-100 relative focus:outline-none"
            aria-label="Notifications"
            title="Notifications"
          >
            <Bell className="w-5 h-5 stroke-[1.8]" />
            {hasUnread && (
              <span className="w-2 h-2 bg-brand-600 rounded-full absolute top-1 right-1 ring-2 ring-white" />
            )}
          </button>

          {/* Notifications Dropdown Panel */}
          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-surface-card border border-surface-border rounded-xl shadow-lg py-2 z-50 text-xs animate-in fade-in zoom-in-95 duration-100">
              <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                <span className="font-semibold text-slate-900 text-sm">Notifications</span>
                {hasUnread && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="text-[11px] text-brand-700 hover:text-brand-900 font-medium flex items-center space-x-1"
                  >
                    <Check className="w-3 h-3" />
                    <span>Mark all read</span>
                  </button>
                )}
              </div>

              <div className="divide-y divide-slate-50 max-h-64 overflow-y-auto">
                <div className="p-3 hover:bg-slate-50/70 transition-colors flex space-x-2.5">
                  <div className="w-6 h-6 rounded-full bg-brand-50 text-brand-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Info className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-slate-800 text-xs">ScaleURL System Operational</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      FastAPI backend & Redis cache services are running.
                    </p>
                  </div>
                </div>

                <div className="p-3 hover:bg-slate-50/70 transition-colors flex space-x-2.5">
                  <div className="w-6 h-6 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Info className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-slate-800 text-xs">Rate Limit Policy</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      10 short URL creations allowed per 60-second window.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => {
              setDropdownOpen(!dropdownOpen);
              setNotificationsOpen(false);
            }}
            className="flex items-center space-x-2.5 p-1 rounded-full hover:bg-slate-100 transition-colors focus:outline-none"
            aria-expanded={dropdownOpen}
          >
            {/* Initials Avatar */}
            <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-800 flex items-center justify-center text-xs font-bold tracking-tight">
              {userInfo.initials || 'U'}
            </div>

            {/* Dynamic User Display Name */}
            <span className="text-sm font-semibold text-slate-800 select-none hidden sm:inline-block">
              {userInfo.displayName || 'User'}
            </span>

            {/* Chevron */}
            <ChevronDown
              className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${
                dropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Dropdown Menu */}
          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-surface-card border border-surface-border rounded-xl shadow-lg py-1.5 z-50 text-sm animate-in fade-in zoom-in-95 duration-100">
              <div className="px-4 py-2.5 border-b border-slate-100">
                <p className="font-semibold text-slate-800 leading-tight">{userInfo.displayName || 'User'}</p>
                <p className="text-xs text-slate-500 truncate mt-0.5">{user?.email}</p>
              </div>

              <div className="py-1">
                <Link
                  to="/settings"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center px-4 py-2 text-slate-700 hover:bg-slate-50 transition-colors space-x-2.5"
                >
                  <Settings className="w-4 h-4 text-slate-400" />
                  <span>Settings</span>
                </Link>
                <div className="flex items-center px-4 py-2 text-slate-500 space-x-2.5 text-xs">
                  <User className="w-4 h-4 text-slate-400" />
                  <span>ID: #{user?.id}</span>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center px-4 py-2 text-red-600 hover:bg-red-50 transition-colors space-x-2.5 text-left"
                >
                  <LogOut className="w-4 h-4 text-red-500" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default TopNav;
