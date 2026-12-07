import React from 'react';
import { LogOut, Shield, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getUserDisplayInfo } from '../utils/user';
import { formatDate } from '../utils/formatters';

export const SettingsPage: React.FC = () => {
  const { user, logout } = useAuth();
  const userInfo = getUserDisplayInfo(user);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Settings</h1>
        <p className="text-xs text-slate-500 mt-1">
          Manage your account credentials and system preferences.
        </p>
      </div>

      <div className="bg-surface-card border border-slate-200/70 rounded-2xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-6">
        <div className="flex items-center space-x-4 pb-6 border-b border-slate-100">
          <div className="w-14 h-14 rounded-full bg-brand-100 text-brand-800 flex items-center justify-center text-lg font-bold">
            {userInfo.initials || 'U'}
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">{userInfo.displayName || 'User'}</h2>
            <p className="text-xs text-slate-500">{user?.email || 'No email registered'}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 bg-slate-50/70 rounded-xl border border-slate-100">
            <div className="flex items-center space-x-2 text-slate-500 mb-1">
              <User className="w-3.5 h-3.5 text-brand-600" />
              <span className="font-semibold uppercase tracking-wider text-[10px]">
                User ID
              </span>
            </div>
            <p className="font-mono font-medium text-slate-800 text-sm">#{user?.id}</p>
          </div>

          <div className="p-4 bg-slate-50/70 rounded-xl border border-slate-100">
            <div className="flex items-center space-x-2 text-slate-500 mb-1">
              <Shield className="w-3.5 h-3.5 text-brand-600" />
              <span className="font-semibold uppercase tracking-wider text-[10px]">
                Account Created
              </span>
            </div>
            <p className="font-medium text-slate-800 text-sm">
              {user?.created_at ? formatDate(user.created_at) : 'N/A'}
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-900">Sign out of your session</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Securely logs out of this device and removes your session token.
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center space-x-2 px-4 py-2 border border-red-200 text-red-600 hover:bg-red-50 rounded-xl text-xs font-semibold transition-colors"
          >
            <LogOut className="w-3.5 h-3.5 text-red-500" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
