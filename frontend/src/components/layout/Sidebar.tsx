import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Home,
  Link2,
  LogOut,
  Settings,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  onItemClick?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isCollapsed = false,
  onToggleCollapse,
  onItemClick,
}) => {
  const { logout } = useAuth();

  const navItems = [
    { name: 'Overview', to: '/', icon: Home },
    { name: 'My URLs', to: '/urls', icon: Link2 },
    { name: 'Analytics', to: '/analytics', icon: BarChart3 },
    { name: 'Settings', to: '/settings', icon: Settings },
  ];

  return (
    <aside
      className={`min-h-screen bg-surface-ground flex flex-col justify-between py-6 border-r border-transparent select-none transition-all duration-200 ${
        isCollapsed ? 'w-20 px-2' : 'w-60 px-4'
      }`}
    >
      <div>
        {/* Header / Logo / Collapse Toggle */}
        <div
          className={`flex items-center mb-8 ${
            isCollapsed ? 'flex-col space-y-3 px-1 items-center justify-center' : 'justify-between px-3'
          }`}
        >
          <div className="flex items-center space-x-2.5">
            <div className="text-brand-600 flex-shrink-0" title="ScaleURL">
              <Link2 className="w-6 h-6 stroke-[2.5] rotate-[-45deg]" />
            </div>
            {!isCollapsed && (
              <span className="text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap">
                ScaleURL
              </span>
            )}
          </div>

          {/* Desktop Toggle Button */}
          {onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors hidden md:inline-flex items-center justify-center"
              title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isCollapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.to}
                end={item.to === '/'}
                onClick={onItemClick}
                title={isCollapsed ? item.name : undefined}
                className={({ isActive }) =>
                  `flex items-center rounded-xl text-sm font-medium transition-all duration-150 ${
                    isCollapsed
                      ? 'w-12 h-12 mx-auto justify-center'
                      : 'px-3.5 py-2.5 space-x-3 w-full'
                  } ${
                    isActive
                      ? 'bg-brand-50 text-brand-900 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`w-5 h-5 flex-shrink-0 transition-colors ${
                        isActive ? 'text-brand-700 stroke-[2.2]' : 'text-slate-500 stroke-[1.8]'
                      }`}
                    />
                    {!isCollapsed && (
                      <span className="whitespace-nowrap truncate">{item.name}</span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Pinned Logout at bottom */}
      <div className={isCollapsed ? 'px-1 pt-4' : 'px-2 pt-4'}>
        <button
          type="button"
          onClick={() => {
            if (onItemClick) onItemClick();
            logout();
          }}
          title={isCollapsed ? 'Logout' : undefined}
          className={`flex items-center rounded-xl text-sm font-medium text-slate-700 hover:text-red-600 hover:bg-red-50/70 transition-colors ${
            isCollapsed
              ? 'w-12 h-12 mx-auto justify-center'
              : 'w-full px-3.5 py-2.5 space-x-3'
          }`}
          aria-label="Logout"
        >
          <LogOut className="w-5 h-5 flex-shrink-0 stroke-[1.8] text-slate-500" />
          {!isCollapsed && <span className="whitespace-nowrap">Logout</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
