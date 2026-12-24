'use client';

import React from 'react';
import {
  Car,
  ClipboardCheck,
  Home,
  LayoutDashboard,
  Map,
  PlusCircle,
  ReceiptText,
  Settings,
  TicketCheck,
  Wallet,
} from 'lucide-react';
import { useSthavya } from '@/lib/store';

export function MobileBottomNav() {
  const { role, activeNavTab, setActiveNavTab, bookings, spaces } = useSthavya();

  const activeDriverBookings = bookings.filter(
    (b) =>
      b.driverId === 'driver-demo' &&
      (b.status === 'active' || b.status === 'reserved' || b.status === 'overtime')
  ).length;
  const pendingSpaces = spaces.filter((s) => s.approvalStatus === 'pending').length;

  const tabs =
    role === 'driver'
      ? [
          { id: 'map', label: 'Map', icon: Map },
          {
            id: 'bookings',
            label: 'Bookings',
            icon: TicketCheck,
            badge: activeDriverBookings || undefined,
          },
          { id: 'vehicles', label: 'Vehicles', icon: Car },
          { id: 'overview', label: '3D Home', icon: Home },
        ]
      : role === 'host'
        ? [
            { id: 'host-dashboard', label: 'Dashboard', icon: Home },
            { id: 'host-onboard', label: 'Add Space', icon: PlusCircle },
            { id: 'host-wallet', label: 'Wallet', icon: Wallet },
            { id: 'host-qr', label: 'Gate QR', icon: TicketCheck },
          ]
        : [
            { id: 'admin-overview', label: 'KPIs', icon: LayoutDashboard },
            {
              id: 'admin-kyc',
              label: 'KYC',
              icon: ClipboardCheck,
              badge: pendingSpaces || undefined,
            },
            { id: 'admin-config', label: 'Config', icon: Settings },
            { id: 'admin-ledger', label: 'Ledger', icon: ReceiptText },
          ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 inset-x-0 z-[1000] md:hidden border-t border-slate-200 bg-white/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-4 h-16">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeNavTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveNavTab(tab.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition-colors ${
                active ? 'text-sthavya-blue' : 'text-slate-500'
              }`}
            >
              <span className="relative">
                <Icon className="h-5 w-5" />
                {tab.badge !== undefined && (
                  <span className="absolute -top-1.5 -right-2 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-500 px-1 text-[9px] font-extrabold text-white">
                    {tab.badge}
                  </span>
                )}
              </span>
              <span>{tab.label}</span>
              {active && (
                <span className="absolute top-0 h-0.5 w-10 rounded-full bg-sthavya-blue" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
