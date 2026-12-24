'use client';

import React from 'react';
import { Clock, Percent, Sliders, Zap } from 'lucide-react';
import { useSthavya } from '@/lib/store';

export function PlatformConfigPanel() {
  const { config, updateConfig } = useSthavya();

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h3 className="text-lg font-extrabold text-sthavya-ink">
          Live Platform Configuration
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Changes take effect immediately across Driver pricing quotes, UPI split-payout badges, and overtime math.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card space-y-6">
        {/* Commission Slider */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-sm font-extrabold text-sthavya-ink">
              <Percent className="h-4 w-4 text-sthavya-blue" />
              Platform Commission %
            </label>
            <div className="flex items-center gap-2 text-xs font-extrabold">
              <span className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-emerald-700">
                Host: {100 - config.commissionPercent}%
              </span>
              <span className="rounded-lg bg-sthavya-blue-soft border border-indigo-200 px-2.5 py-1 text-sthavya-blue">
                STHAVYA: {config.commissionPercent}%
              </span>
            </div>
          </div>
          <input
            type="range"
            min={5}
            max={40}
            step={1}
            value={config.commissionPercent}
            onChange={(e) =>
              updateConfig({ commissionPercent: Number(e.target.value) })
            }
            className="w-full accent-sthavya-blue h-2 cursor-pointer"
          />
          <div className="flex justify-between text-[11px] font-semibold text-slate-400">
            <span>5% (Growth)</span>
            <span>15% (i-HUB Pitch Default)</span>
            <span>40% (Max)</span>
          </div>
        </div>

        {/* Grace Period + Surge Factor */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
          <div>
            <label className="inline-flex items-center gap-1.5 text-xs font-extrabold text-sthavya-ink mb-1.5">
              <Clock className="h-4 w-4 text-amber-600" />
              Overtime Grace Period (minutes)
            </label>
            <input
              type="number"
              min={0}
              max={60}
              value={config.gracePeriodMinutes}
              onChange={(e) =>
                updateConfig({
                  gracePeriodMinutes: Math.max(0, Math.min(60, Number(e.target.value))),
                })
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-extrabold focus:border-sthavya-blue focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              No overtime fee charged during the first {config.gracePeriodMinutes} minutes past endTime.
            </p>
          </div>

          <div>
            <label className="inline-flex items-center gap-1.5 text-xs font-extrabold text-sthavya-ink mb-1.5">
              <Sliders className="h-4 w-4 text-red-600" />
              Overtime Surge Factor (×)
            </label>
            <input
              type="number"
              min={1.0}
              max={3.0}
              step={0.05}
              value={config.overtimeSurgeFactor}
              onChange={(e) =>
                updateConfig({
                  overtimeSurgeFactor: Math.max(1, Math.min(3, Number(e.target.value))),
                })
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-extrabold focus:border-sthavya-blue focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Applied per billable minute past the grace window.
            </p>
          </div>
        </div>

        {/* Auto-Approve Fast Demo Toggle */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-sm font-extrabold text-sthavya-ink">
              <Zap className="h-4 w-4 text-amber-500" />
              Auto-Approve New Listings (Fast Demo Mode)
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              Keep OFF to demonstrate live Admin KYC approval during your pitch.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={config.autoApproveDemoMode}
            onClick={() =>
              updateConfig({ autoApproveDemoMode: !config.autoApproveDemoMode })
            }
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
              config.autoApproveDemoMode ? 'bg-sthavya-blue' : 'bg-slate-200'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform ${
                config.autoApproveDemoMode ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
