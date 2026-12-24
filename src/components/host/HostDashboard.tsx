'use client';

import React, { useState } from 'react';
import {
  Car,
  Clock,
  KeyRound,
  MapPin,
  PlusCircle,
  Power,
  QrCode,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useSthavya } from '@/lib/store';
import { FALLBACK_SPACE_SVG } from '@/lib/seedData';
import { PrintableGateQR } from './PrintableGateQR';
import { ParkingSpace } from '@/types/sthavya';

export function HostDashboard({
  onOpenWizard,
}: {
  onOpenWizard: () => void;
}) {
  const { spaces, bookings, toggleSpaceOpen, verifyOtpCheckInOut } = useSthavya();
  const [selectedSpaceId, setSelectedSpaceId] = useState<string>(spaces[0]?.id || '');
  const [otpInput, setOtpInput] = useState('');
  const [otpFeedback, setOtpFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [qrSpace, setQrSpace] = useState<ParkingSpace | null>(null);

  const selectedSpace =
    spaces.find((s) => s.id === selectedSpaceId) || spaces[0];

  const liveBookings = bookings.filter(
    (b) =>
      b.spaceId === selectedSpace?.id &&
      (b.status === 'reserved' || b.status === 'active' || b.status === 'overtime')
  );

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSpace || !otpInput.trim()) return;
    const res = verifyOtpCheckInOut(selectedSpace.id, otpInput);
    setOtpFeedback({ ok: res.ok, msg: res.message });
    if (res.ok) setOtpInput('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-sthavya-ink">
            Host Operations Dashboard
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Toggle availability live, verify driver OTPs, and print your gate QR standee.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenWizard}
          className="inline-flex items-center gap-1.5 rounded-xl bg-sthavya-blue px-4 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-sthavya-blue-hover transition-colors"
        >
          <PlusCircle className="h-4 w-4" />
          Register New Driveway
        </button>
      </div>

      {/* Property Switcher Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {spaces.map((space) => {
          const isSelected = space.id === selectedSpace?.id;
          const activeCount = bookings.filter(
            (b) =>
              b.spaceId === space.id &&
              (b.status === 'reserved' || b.status === 'active' || b.status === 'overtime')
          ).length;

          return (
            <div
              key={space.id}
              onClick={() => setSelectedSpaceId(space.id)}
              className={`cursor-pointer rounded-2xl border bg-white p-3.5 transition-all ${
                isSelected
                  ? 'border-sthavya-blue ring-2 ring-sthavya-blue/15 shadow-card'
                  : 'border-slate-200 hover:border-slate-300 shadow-sm'
              }`}
            >
              <div className="flex gap-3">
                <img
                  src={space.photoUrl}
                  alt={space.title}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = FALLBACK_SPACE_SVG;
                  }}
                  className="h-16 w-20 rounded-xl object-cover shrink-0 border border-slate-100"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-1.5">
                    <h3 className="text-sm font-extrabold text-sthavya-ink truncate">
                      {space.title}
                    </h3>
                    {space.approvalStatus === 'approved' ? (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[9px] font-extrabold text-emerald-700 shrink-0">
                        <ShieldCheck className="h-3 w-3" />
                        LIVE
                      </span>
                    ) : space.approvalStatus === 'pending' ? (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-700 shrink-0">
                        <ShieldAlert className="h-3 w-3" />
                        KYC
                      </span>
                    ) : (
                      <span className="rounded-full bg-red-50 px-1.5 py-0.5 text-[9px] font-extrabold text-red-700 shrink-0">
                        REJECTED
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                    <MapPin className="h-3 w-3 shrink-0" />
                    {space.locality}, {space.city}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-[11px] font-bold">
                    <span className="text-slate-600">
                      {activeCount} active / {space.carCapacity + space.bikeCapacity} bays
                    </span>
                    <span
                      className={
                        space.isOpen ? 'text-emerald-600' : 'text-slate-400'
                      }
                    >
                      {space.isOpen ? '● Open' : '○ Paused'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Property Controls */}
      {selectedSpace && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Live Status + Gate QR + OTP Verifier */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    Active Property Control
                  </p>
                  <h3 className="text-lg font-extrabold text-sthavya-ink mt-0.5">
                    {selectedSpace.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {selectedSpace.dimensions} • {selectedSpace.carCapacity} Cars | {selectedSpace.bikeCapacity} Bikes
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSpaceOpen(selectedSpace.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold transition-all shrink-0 ${
                    selectedSpace.isOpen
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                      : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                  }`}
                >
                  <Power className="h-3.5 w-3.5" />
                  {selectedSpace.isOpen ? 'Open' : 'Closed'}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setQrSpace(selectedSpace)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-sthavya-blue/30 bg-sthavya-blue-soft py-2.5 text-xs font-extrabold text-sthavya-blue hover:bg-indigo-100 transition-colors"
              >
                <QrCode className="h-4 w-4" />
                Download / Preview Printable Gate QR Sign
              </button>
            </div>

            {/* OTP Gate Verifier */}
            <form
              onSubmit={handleVerifyOtp}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card space-y-3"
            >
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-sthavya-blue" />
                <h4 className="text-sm font-extrabold text-sthavya-ink">
                  Verify Check-In / Check-Out OTP
                </h4>
              </div>
              <p className="text-xs text-slate-500">
                Enter the driver&apos;s 4-digit OTP to check in a reserved booking or check out an active vehicle.
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={4}
                  placeholder="4-digit OTP"
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-center font-mono text-base font-extrabold tracking-[0.35em] focus:border-sthavya-blue focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-sthavya-ink px-4 py-2.5 text-xs font-extrabold text-white hover:bg-sthavya-blue transition-colors"
                >
                  Verify
                </button>
              </div>
              {otpFeedback && (
                <p
                  className={`text-xs font-bold rounded-lg px-3 py-2 ${
                    otpFeedback.ok
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-red-50 text-red-700'
                  }`}
                >
                  {otpFeedback.msg}
                </p>
              )}
            </form>
          </div>

          {/* Right: Active & Incoming Vehicles */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-card space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-extrabold text-sthavya-ink">
                Active &amp; Incoming Vehicles ({liveBookings.length})
              </h4>
              <span className="text-[11px] font-semibold text-slate-400">
                Live synced across tabs
              </span>
            </div>

            {liveBookings.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center">
                <Car className="mx-auto h-8 w-8 text-slate-300" />
                <p className="mt-2 text-sm font-bold text-slate-600">
                  No active vehicles parked right now
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Switch to Driver role and book this driveway to see it appear live here.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {liveBookings.map((b) => (
                  <div
                    key={b.id}
                    className={`rounded-xl border p-3.5 flex flex-wrap items-center justify-between gap-3 ${
                      b.status === 'overtime'
                        ? 'border-red-200 bg-red-50/50'
                        : b.status === 'active'
                          ? 'border-emerald-200 bg-emerald-50/40'
                          : 'border-amber-200 bg-amber-50/40'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-extrabold text-sthavya-ink">
                          {b.vehiclePlate}
                        </span>
                        <span className="rounded-full bg-white border border-slate-200 px-2 py-0.5 text-[10px] font-extrabold uppercase text-slate-700">
                          {b.status}
                        </span>
                        {b.bayLabel && (
                          <span className="rounded-full bg-sthavya-blue-soft px-2 py-0.5 text-[10px] font-extrabold text-sthavya-blue">
                            Bay {b.bayLabel}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-1 flex items-center gap-2">
                        <span>{b.driverName}</span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {b.durationHours}h
                        </span>
                        <span>•</span>
                        <span className="font-bold text-emerald-700">
                          Host: ₹{b.hostShare.toFixed(0)}
                        </span>
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-bold uppercase text-slate-400">
                        Gate OTP
                      </p>
                      <button
                        type="button"
                        onClick={() => setOtpInput(b.otpCode)}
                        title="Tap to autofill OTP verifier"
                        className="font-mono text-base font-extrabold text-sthavya-blue hover:underline"
                      >
                        {b.otpCode}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {qrSpace && (
        <PrintableGateQR space={qrSpace} onClose={() => setQrSpace(null)} />
      )}
    </div>
  );
}
