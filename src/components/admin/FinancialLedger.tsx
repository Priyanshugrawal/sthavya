'use client';

import React, { useMemo, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { useSthavya } from '@/lib/store';

export function FinancialLedger() {
  const { bookings } = useSthavya();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.id.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q) ||
        b.vehiclePlate.toLowerCase().includes(q) ||
        b.spaceTitle.toLowerCase().includes(q) ||
        b.txnRef.toLowerCase().includes(q)
      );
    });
  }, [bookings, query, statusFilter]);

  const handleDownloadCsv = () => {
    const header = [
      'Booking ID',
      'Txn Ref',
      'City',
      'Space',
      'Vehicle Plate',
      'Gross Total (INR)',
      'Overtime Fee (INR)',
      'Host Payout (INR)',
      'STHAVYA Revenue (INR)',
      'Status',
    ];
    const rows = filtered.map((b) => [
      b.id,
      b.txnRef,
      b.city,
      `"${b.spaceTitle.replace(/"/g, '""')}"`,
      b.vehiclePlate,
      b.grandTotal.toFixed(2),
      b.overtimeFee.toFixed(2),
      b.hostShare.toFixed(2),
      b.platformCommission.toFixed(2),
      b.status,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sthavya-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold text-sthavya-ink">
            Auditable Financial &amp; Commission Ledger
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time split payouts synced across Driver checkout, Overtime engine, and Host Wallet.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownloadCsv}
          className="inline-flex items-center gap-1.5 rounded-xl bg-sthavya-ink px-4 py-2 text-xs font-extrabold text-white hover:bg-sthavya-blue transition-colors"
        >
          <Download className="h-3.5 w-3.5" />
          Download CSV
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search Booking ID, plate, city, or TXN ref…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs font-semibold focus:border-sthavya-blue focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold focus:border-sthavya-blue focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="reserved">Reserved</option>
          <option value="active">Active</option>
          <option value="overtime">Overtime</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 border-b border-slate-100">
              <tr>
                <th className="px-4 py-3">Booking ID</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">Vehicle Plate</th>
                <th className="px-4 py-3 text-right">Gross Total</th>
                <th className="px-4 py-3 text-right">Overtime Fee</th>
                <th className="px-4 py-3 text-right">Host Payout</th>
                <th className="px-4 py-3 text-right">STHAVYA Revenue</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="font-mono font-bold text-sthavya-ink">{b.id}</p>
                    <p className="font-mono text-[10px] text-slate-400">{b.txnRef}</p>
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-700">{b.city}</td>
                  <td className="px-4 py-3 font-mono font-bold text-slate-700 whitespace-nowrap">
                    {b.vehiclePlate}
                  </td>
                  <td className="px-4 py-3 text-right font-extrabold text-sthavya-ink">
                    ₹{b.grandTotal.toFixed(0)}
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-red-600">
                    {b.overtimeFee > 0 ? `+₹${b.overtimeFee}` : '—'}
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-emerald-700">
                    ₹{b.hostShare.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right font-extrabold text-sthavya-blue">
                    ₹{b.platformCommission.toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                        b.status === 'completed'
                          ? 'bg-emerald-100 text-emerald-700'
                          : b.status === 'overtime'
                            ? 'bg-red-100 text-red-700'
                            : b.status === 'active'
                              ? 'bg-indigo-100 text-sthavya-blue'
                              : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-slate-400 font-semibold">
                    No matching transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
