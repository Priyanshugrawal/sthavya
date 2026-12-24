'use client';

import React from 'react';
import {
  Car,
  ClipboardCheck,
  Home,
  LayoutDashboard,
  Map,
  PlusCircle,
  QrCode,
  ReceiptText,
  Settings,
  Sparkles,
  TicketCheck,
  Wallet,
} from 'lucide-react';
import { useSthavya } from '@/lib/store';
import { BrandLogo } from '@/components/common/BrandLogo';

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export function DesktopSidebar() {
  const { role, activeNavTab, setActiveNavTab, bookings, spaces, config } =
    useSthavya();

  const activeDriverBookings = bookings.filter(
    (b) => b.driverId === 'driver-demo' && (b.status === 'active' || b.status === 'reserved' || b.status === 'overtime')
  ).length;
  const pendingSpaces = spaces.filter((s) => s.approvalStatus === 'pending').length;

  const isAdmin = role === 'admin';

  const driverItems: NavItem[] = [
    { id: 'map', label: 'Live Map', icon: Map },
    { id: 'overview', label: '3D Showcase', icon: Sparkles },
    { id: 'bookings', label: 'My Bookings', icon: TicketCheck, badge: activeDriverBookings || undefined },
    { id: 'vehicles', label: 'My Vehicles', icon: Car },
  ];

  const hostItems: NavItem[] = [
    { id: 'host-dashboard', label: 'Host Dashboard', icon: Home },
    { id: 'host-onboard', label: 'List New Space', icon: PlusCircle },
    { id: 'host-wallet', label: 'Earnings Wallet', icon: Wallet },
    { id: 'host-qr', label: 'Gate QR Sign', icon: QrCode },
  ];

  const adminItems: NavItem[] = [
    { id: 'admin-overview', label: 'Command Center', icon: LayoutDashboard },
    { id: 'admin-kyc', label: 'KYC Queue', icon: ClipboardCheck, badge: pendingSpaces || undefined },
    { id: 'admin-config', label: 'Pricing Config', icon: Settings },
    { id: 'admin-ledger', label: 'Financial Ledger', icon: ReceiptText },
  ];

  const items =
    role === 'driver' ? driverItems : role === 'host' ? hostItems : adminItems;

  return (
    <aside
      className={`hidden md:flex md:flex-col md:w-56 lg:w-60 shrink-0 border-r min-h-[calc(100vh-56px)] sticky top-14 h-[calc(100vh-56px)] ${
        isAdmin
          ? 'bg-sthavya-ink border-slate-800 text-white'
          : 'bg-white border-slate-200 text-slate-900'
      }`}
    >
      {/* Admin dark sidebar top brand lockup with required white badge surface */}
      {isAdmin ? (
        <div className="px-4 pt-5 pb-4 border-b border-slate-800 flex items-center justify-between gap-2">
          <BrandLogo variant="lockup" size="sm" surface="dark" />
          <span className="rounded-md bg-sthavya-blue px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-white">
            ADMIN
          </span>
        </div>
      ) : (
        <div className="px-4 pt-5 pb-3 border-b border-slate-100">
          <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
            {role === 'driver' ? 'Driver Console' : 'Homeowner Host'}
          </p>
          <p className="mt-0.5 text-sm font-bold text-sthavya-ink">
            {role === 'driver' ? 'Find & Book Bays' : 'Monetize Driveway'}
          </p>
        </div>
      )}

      <nav className="flex-1 px-3 py-4 space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeNavTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveNavTab(item.id)}
              className={`w-full flex items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all ${
                isAdmin
                  ? active
                    ? 'bg-sthavya-blue text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  : active
                    ? 'bg-sthavya-blue-soft text-sthavya-blue'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-sthavya-ink'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span
                  className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[11px] font-extrabold ${
                    isAdmin
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-sthavya-blue text-white'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Live Split Policy Footer Pill */}
      <div className="p-3.5 mt-auto">
        <div
          className={`rounded-xl border p-3 text-xs ${
            isAdmin
              ? 'border-slate-800 bg-slate-900/90 text-slate-300'
              : 'border-slate-200 bg-slate-50 text-slate-600'
          }`}
        >
          <p
            className={`font-bold ${isAdmin ? 'text-white' : 'text-sthavya-ink'}`}
          >
            Live Revenue Split
          </p>
          <div className="mt-1.5 flex items-center justify-between text-[11px]">
            <span>Host Payout</span>
            <span className="font-extrabold text-emerald-500">
              {100 - config.commissionPercent}%
            </span>
          </div>
          <div className="mt-1 flex items-center justify-between text-[11px]">
            <span>STHAVYA Fee</span>
            <span className="font-extrabold text-sthavya-blue">
              {config.commissionPercent}%
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${100 - config.commissionPercent}%` }}
            />
          </div>
        </div>
      </div>
    </aside>
  );
}
