import { useState, type ReactNode } from 'react';
import {
  Activity,
  Building2,
  Car,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldAlert,
  Siren,
  Users,
  X,
} from 'lucide-react';
import type { AuthenticatedPage, UserProfile } from '../types/safeguard';
import { getInitials } from '../utils/safetyLogic';
import { BrandMark } from './BrandMark';

interface NavItem {
  id: AuthenticatedPage;
  label: string;
  icon: typeof LayoutDashboard;
}

const PRIMARY_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'live-monitoring', label: 'Live Monitoring', icon: Activity },
  { id: 'driving-mode', label: 'Driving Mode', icon: Car },
  { id: 'accident-history', label: 'Accident History', icon: History },
];

const RESPONSE_NAV: NavItem[] = [
  { id: 'emergency-contacts', label: 'Emergency Contacts', icon: Users },
  { id: 'nearby-hospitals', label: 'Nearby Hospitals', icon: Building2 },
  { id: 'police-stations', label: 'Police Stations', icon: Siren },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const PAGE_TITLES: Record<AuthenticatedPage, string> = {
  dashboard: 'Dashboard',
  'live-monitoring': 'Live Monitoring',
  'driving-mode': 'Driving Mode',
  'accident-history': 'Accident History',
  'emergency-contacts': 'Emergency Contacts',
  'nearby-hospitals': 'Nearby Hospitals',
  'police-stations': 'Police Stations',
  settings: 'Settings',
};

interface AppShellProps {
  currentPage: AuthenticatedPage;
  user: UserProfile;
  firebaseModeLabel: string;
  onNavigate: (page: AuthenticatedPage) => void;
  onOpenAlertDrill: () => void;
  onSignOut: () => void;
  children: ReactNode;
}

export function AppShell({
  currentPage,
  user,
  firebaseModeLabel,
  onNavigate,
  onOpenAlertDrill,
  onSignOut,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelectPage = (page: AuthenticatedPage) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  const renderNavSection = (heading: string, items: NavItem[]) => (
    <div className="space-y-1">
      <p className="px-3 pb-1.5 text-[11px] font-medium text-[#7088B0]">{heading}</p>
      {items.map((item) => {
        const Icon = item.icon;
        const active = currentPage === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleSelectPage(item.id)}
            aria-current={active ? 'page' : undefined}
            className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium whitespace-nowrap cursor-pointer ${
              active
                ? 'bg-[#2563EB]/20 text-white border border-[#3B82F6]/40'
                : 'text-[#A2B6D6] border border-transparent hover:bg-[#112142] hover:text-white'
            }`}
          >
            <Icon
              className={`h-4 w-4 shrink-0 ${active ? 'text-[#38BDF8]' : 'text-[#7088B0]'}`}
              aria-hidden="true"
            />
            <span className="truncate">{item.label}</span>
          </button>
        );
      })}
    </div>
  );

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#081226] border-r border-[#16294F]">
      <div className="flex flex-col gap-6 p-4 overflow-y-auto">
        <div className="flex items-center justify-between px-1 pt-1">
          <BrandMark />
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg text-[#94A9CA] hover:bg-[#132447] hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Main navigation" className="space-y-6">
          {renderNavSection('Monitoring', PRIMARY_NAV)}
          {renderNavSection('Response & System', RESPONSE_NAV)}
        </nav>
      </div>

      <div className="border-t border-[#16294F] p-4 space-y-3">
        <div className="flex items-center gap-3 px-1">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#132447] border border-[#294680] font-display text-xs font-semibold text-[#38BDF8]">
            {getInitials(user.fullName)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-white truncate">{user.fullName}</p>
            <p className="text-xs text-[#8DA4C8] truncate">{user.email}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="w-full flex items-center justify-center gap-2 rounded-lg border border-[#1D3564] bg-[#0B152C] px-3 py-2 text-xs font-medium text-[#C5D5EE] hover:border-[#3B82F6]/60 hover:text-white cursor-pointer whitespace-nowrap"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Sign Out</span>
        </button>

        <p className="text-[11px] text-[#6D85AD] px-1">
          {firebaseModeLabel} · By Vishnu Vardhan
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#060D1F] text-[#E6EEF9] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#030712]/75"
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[82vw] h-full">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Top Header Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[#16294F] bg-[#060D1F]/95 backdrop-blur-sm px-4 sm:px-8 h-16">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#1D3564] bg-[#0B152C] text-[#E6EEF9] hover:border-[#3B82F6] cursor-pointer"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-[#7D94BA] whitespace-nowrap">SAFEGUARD</span>
              <span className="hidden sm:inline text-[#3E5887]" aria-hidden="true">/</span>
              <h1 className="font-display text-base sm:text-lg font-semibold text-white truncate">
                {PAGE_TITLES[currentPage]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenAlertDrill}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-[#1D4ED8] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Test Alert Drill</span>
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-8 py-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
