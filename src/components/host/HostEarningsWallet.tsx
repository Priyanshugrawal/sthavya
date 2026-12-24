'use client';

import React, { useMemo } from 'react';
import { ArrowUpRight, IndianRupee, TrendingUp, Wallet } from 'lucide-react';
import { useSthavya } from '@/lib/store';

export function HostEarningsWallet() {
  const { bookings, config } = useSthavya();

  const validBookings = useMemo(
    () => bookings.filter((b) => b.status !== 'cancelled'),
    [bookings]
  );

  const totals = useMemo(() => {
    const gross = validBookings.reduce((sum, b) => sum + b.grandTotal, 0);
    const fee = validBookings.reduce((sum, b) => sum + b.platformCommission, 0);
    const net = validBookings.reduce((sum, b) => sum + b.hostShare, 0);
    const completedNet = validBookings
      .filter((b) => b.status === 'completed')
      .reduce((sum, b) => sum + b.hostShare, 0);
    return { gross, fee, net, completedNet };
  }, [validBookings]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-sthavya-ink">
          Host Earnings Wallet
        </h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Transparent split-payout accounting — currently {100 - config.commissionPercent}% Host / {config.commissionPercent}% Platform fee.
        </p>
      </div>

      {/* 3 Wallet Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              Gross Booking Value
            </span>
            <IndianRupee className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-sthavya-ink">
            ₹{totals.gross.toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Across {validBookings.length} total bookings
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              Platform Fee Deducted
            </span>
            <TrendingUp className="h-4 w-4 text-sthavya-blue" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-sthavya-blue">
            ₹{totals.fee.toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Active split rate: {config.commissionPercent}%
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-600 p-5 text-white shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-100">
              Net Host Payout ({100 - config.commissionPercent}%)
            </span>
            <Wallet className="h-4 w-4 text-emerald-100" />
          </div>
          <p className="mt-2 text-2xl font-extrabold">
            ₹{totals.net.toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-emerald-100 inline-flex items-center gap-1">
            <ArrowUpRight className="h-3.5 w-3.5" />
            ₹{totals.completedNet.toFixed(2)} settled
          </p>
        </div>
      </div>

      {/* Transaction History Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-card overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100">
          <h3 className="text-sm font-extrabold text-sthavya-ink">
            Split-Payout Transaction History
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[11px] font-extrabold uppercase tracking-wider text-slate-400 border-b border-slate-100">
              <tr>
                <th className="px-4 py-3">Booking / Ref</th>
                <th className="px-4 py-3">Space</th>
                <th className="px-4 py-3">Vehicle</th>
                <th className="px-4 py-3 text-right">Gross</th>
                <th className="px-4 py-3 text-right">Fee</th>
                <th className="px-4 py-3 text-right">Net Host</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {validBookings.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="font-mono font-bold text-sthavya-ink">{b.id}</p>
                    <p className="font-mono text-[10px] text-slate-400">{b.txnRef}</p>
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-700 whitespace-nowrap">
                    {b.spaceTitle}
                  </td>
                  <td className="px-4 py-3 font-mono font-bold text-slate-600 whitespace-nowrap">
                    {b.vehiclePlate}
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-sthavya-ink">
                    ₹{b.grandTotal.toFixed(0)}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-sthavya-blue">
                    ₹{b.platformCommission.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right font-extrabold text-emerald-700">
                    ₹{b.hostShare.toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                        b.status === 'completed'
                          ? 'bg-emerald-100 text-emerald-700'
                          : b.status === 'overtime'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-indigo-100 text-sthavya-blue'
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
