'use client';

import React, { useMemo } from 'react';
import { Activity, IndianRupee, ShieldCheck, TrendingUp } from 'lucide-react';
import { useSthavya } from '@/lib/store';

export function AdminKPIHeader() {
  const { spaces, bookings } = useSthavya();

  const stats = useMemo(() => {
    const verifiedHosts = spaces.filter((s) => s.approvalStatus === 'approved').length;
    const pendingHosts = spaces.filter((s) => s.approvalStatus === 'pending').length;
    const activeSessions = bookings.filter(
      (b) => b.status === 'active' || b.status === 'reserved' || b.status === 'overtime'
    ).length;
    const valid = bookings.filter((b) => b.status !== 'cancelled');
    const gbv = valid.reduce((sum, b) => sum + b.grandTotal, 0);
    const revenue = valid.reduce((sum, b) => sum + b.platformCommission, 0);
    return { verifiedHosts, pendingHosts, activeSessions, gbv, revenue };
  }, [spaces, bookings]);

  const cards = [
    {
      label: 'Verified Hosts',
      value: String(stats.verifiedHosts),
      sub: `${stats.pendingHosts} pending KYC review`,
      icon: ShieldCheck,
      tone: 'text-emerald-600 bg-emerald-50 border-emerald-200',
    },
    {
      label: 'Active Live Bookings',
      value: String(stats.activeSessions),
      sub: 'Reserved, active & overtime',
      icon: Activity,
      tone: 'text-sthavya-blue bg-indigo-50 border-indigo-200',
    },
    {
      label: 'Gross Booking Volume',
      value: `₹${stats.gbv.toFixed(0)}`,
      sub: 'All non-cancelled sessions',
      icon: IndianRupee,
      tone: 'text-sthavya-ink bg-slate-100 border-slate-200',
    },
    {
      label: 'STHAVYA Revenue',
      value: `₹${stats.revenue.toFixed(2)}`,
      sub: 'Platform commission earned',
      icon: TrendingUp,
      tone: 'text-violet-700 bg-violet-50 border-violet-200',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                {card.label}
              </p>
              <span
                className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border ${card.tone}`}
              >
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-sthavya-ink">
              {card.value}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-500">{card.sub}</p>
          </div>
        );
      })}
    </div>
  );
}
