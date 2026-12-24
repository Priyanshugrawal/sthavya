'use client';

import React from 'react';
import {
  CheckCircle2,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useSthavya } from '@/lib/store';
import { FALLBACK_SPACE_SVG } from '@/lib/seedData';

export function KYCApprovalQueue() {
  const { spaces, updateSpaceApproval } = useSthavya();

  const pending = spaces.filter((s) => s.approvalStatus === 'pending');
  const reviewed = spaces.filter((s) => s.approvalStatus !== 'pending');

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-lg font-extrabold text-sthavya-ink">
          Property KYC Verification Queue ({pending.length} Pending)
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Approving a listing immediately publishes its pinpoint onto the Driver live map.
        </p>
      </div>

      {pending.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/40 p-8 text-center">
          <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-500" />
          <p className="mt-2 text-sm font-extrabold text-emerald-900">
            All caught up! Zero pending properties.
          </p>
          <p className="text-xs text-emerald-700 mt-0.5">
            Register a new driveway in Host Mode to watch it appear here in real time.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {pending.map((space) => (
            <div
              key={space.id}
              className="rounded-2xl border border-amber-200 bg-white shadow-card overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[16/9] bg-slate-100">
                <img
                  src={space.photoUrl}
                  alt={space.title}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = FALLBACK_SPACE_SVG;
                  }}
                  className="h-full w-full object-cover"
                />
                <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-sm">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Pending KYC
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col gap-3">
                <div>
                  <h4 className="text-base font-extrabold text-sthavya-ink">
                    {space.title}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-sthavya-blue shrink-0" />
                    {space.address}
                  </p>
                  <p className="font-mono text-[11px] text-slate-400 mt-1">
                    GPS: {space.lat.toFixed(5)}, {space.lng.toFixed(5)} • Host: {space.hostName} ({space.hostPhone})
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                  <span className="rounded-lg bg-slate-100 px-2 py-1 text-slate-700">
                    {space.dimensions}
                  </span>
                  <span className="rounded-lg bg-indigo-50 px-2 py-1 text-sthavya-blue">
                    {space.carCapacity} Cars (₹{space.baseRateCar}/hr)
                  </span>
                  <span className="rounded-lg bg-indigo-50 px-2 py-1 text-sthavya-blue">
                    {space.bikeCapacity} Bikes (₹{space.baseRateBike}/hr)
                  </span>
                </div>

                <div className="mt-auto pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => updateSpaceApproval(space.id, 'approved')}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-700 transition-colors"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Approve &amp; Publish Live
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSpaceApproval(space.id, 'rejected')}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-bold text-red-700 hover:bg-red-100 transition-colors"
                  >
                    <XCircle className="h-4 w-4" />
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Published / Reviewed Properties */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-card overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100">
          <h4 className="text-sm font-extrabold text-sthavya-ink">
            All Reviewed Spaces ({reviewed.length})
          </h4>
        </div>
        <div className="divide-y divide-slate-100">
          {reviewed.map((space) => (
            <div
              key={space.id}
              className="px-4 py-3 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={space.photoUrl}
                  alt={space.title}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = FALLBACK_SPACE_SVG;
                  }}
                  className="h-11 w-14 rounded-lg object-cover shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-sthavya-ink truncate">
                    {space.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    {space.city} • {space.carCapacity}C / {space.bikeCapacity}B • Host: {space.hostName}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                    space.approvalStatus === 'approved'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {space.approvalStatus}
                </span>
                {space.approvalStatus === 'approved' ? (
                  <button
                    type="button"
                    onClick={() => updateSpaceApproval(space.id, 'pending')}
                    className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-100"
                  >
                    Suspend
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => updateSpaceApproval(space.id, 'approved')}
                    className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
                  >
                    Approve
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
