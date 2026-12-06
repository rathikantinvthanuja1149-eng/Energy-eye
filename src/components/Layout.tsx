import React, { useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Bell,
  Building2,
  LayoutDashboard,
  Menu,
  RotateCcw,
  Settings,
  X,
  Zap,
} from 'lucide-react';
import { PageId } from '../types';

const EnergyEyeLogo: React.FC<{ className?: string }> = ({ className = 'h-5 w-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12Z" />
    <path
      d="M12.7 7.8 9.9 12.2h2.6l-1.2 4 3.4-4.6h-2.6l.6-3.8Z"
      fill="currentColor"
      stroke="none"
    />
  </svg>
);

interface LayoutProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  activeAlertsCount: number;
  activeWastageCount: number;
  buildingName: string;
  onSimulateWastage: () => void;
  onResetDemo: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: {
  id: PageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'classrooms', label: 'Classroom Monitoring', icon: Building2 },
  { id: 'wastage', label: 'Wastage Detection', icon: AlertTriangle },
  { id: 'alerts', label: 'Alerts & Notifications', icon: Bell },
  { id: 'reports', label: 'Energy Reports', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const PAGE_TITLES: Record<PageId, string> = {
  dashboard: 'Dashboard Overview',
  classrooms: 'Classroom Monitoring',
  wastage: 'Electricity Wastage Detection',
  alerts: 'Alerts & Notifications',
  reports: 'Energy Reports & Analytics',
  settings: 'System Settings',
};

export const Layout: React.FC<LayoutProps> = ({
  activePage,
  onNavigate,
  activeAlertsCount,
  activeWastageCount,
  buildingName,
  onSimulateWastage,
  onResetDemo,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (page: PageId) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col bg-navy-900 text-white">
      {/* Brand header */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-navy-800">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-electric-500 text-white">
            <EnergyEyeLogo className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="font-display text-base font-bold tracking-tight text-white truncate">
              ENERGY EYE
            </div>
            <div className="text-xs text-electric-400 truncate">
              See Waste. Save Energy.
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-navy-800 hover:text-white transition-colors"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          const count =
            item.id === 'alerts'
              ? activeAlertsCount
              : item.id === 'wastage'
              ? activeWastageCount
              : 0;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-400 ${
                isActive
                  ? 'bg-electric-500 text-white'
                  : 'text-slate-300 hover:bg-navy-800 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </span>
              {count > 0 && (
                <span
                  className={`font-mono text-xs tabular-nums shrink-0 ${
                    isActive
                      ? 'text-white font-semibold'
                      : item.id === 'wastage'
                      ? 'text-amber-300 font-semibold'
                      : 'text-electric-400 font-semibold'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Prototype notice & demo control inside sidebar footer */}
      <div className="p-4 border-t border-navy-800 space-y-3">
        <div className="rounded-lg bg-navy-800/80 p-3.5 text-xs leading-relaxed text-slate-300">
          <div className="font-display font-semibold text-white mb-1">
            ENERGY EYE · Prototype
          </div>
          <p className="text-slate-400">
            Uses simulated campus electricity data. No physical hardware sensors or external messaging services connected.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f4f7fb] text-navy-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-navy-950/60 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {renderSidebarContent()}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-navy-900 hover:bg-slate-50 transition-colors shrink-0"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <div className="text-xs text-slate-500 truncate">
                  ENERGY EYE · {buildingName}
                </div>
                <h1 className="font-display text-lg sm:text-xl font-bold text-navy-900 truncate">
                  {PAGE_TITLES[activePage]}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onResetDemo}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 sm:px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-navy-900 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-500"
                title="Reset all demo data to initial sample values"
              >
                <RotateCcw className="h-4 w-4 text-slate-500 shrink-0" />
                <span className="hidden sm:inline">Reset Demo Data</span>
                <span className="sm:hidden">Reset</span>
              </button>

              <button
                type="button"
                onClick={onSimulateWastage}
                className="inline-flex items-center gap-2 rounded-lg bg-electric-500 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-blue-700 active:scale-[0.99] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-500 focus-visible:ring-offset-2"
              >
                <Zap className="h-4 w-4 shrink-0" />
                <span>Simulate Wastage</span>
              </button>
            </div>
          </div>
        </header>

        {/* Page Viewport */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>

        {/* Application Footer */}
        <footer className="px-4 sm:px-6 lg:px-8 py-4 border-t border-slate-200 bg-white/70 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2 max-w-[1440px] w-full mx-auto">
          <span className="font-medium text-navy-900">
            ENERGY EYE <span className="text-slate-400 font-normal">· See Waste. Save Energy.</span>
          </span>
          <span>Smart Electricity Monitoring Software Prototype</span>
        </footer>
      </div>
    </div>
  );
};
