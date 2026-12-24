'use client';

import React, { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  LogOut,
  Plus,
  ReceiptText,
  Zap,
} from 'lucide-react';
import { Booking } from '@/types/sthavya';
import { useSthavya } from '@/lib/store';
import { BrandLogo } from '@/components/common/BrandLogo';
import { calculateOvertime } from '@/lib/overtimeEngine';
import { formatCountdown } from '@/lib/geoUtils';

interface ActiveSessionCardProps {
  booking: Booking;
  onViewInvoice: (booking: Booking) => void;
}

export function ActiveSessionCard({ booking, onViewInvoice }: ActiveSessionCardProps) {
  const { config, extendBooking, simulateOvertime, completeCheckout } = useSthavya();
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const isFinished = booking.status === 'completed' || booking.status === 'cancelled';
  const remainingMs = new Date(booking.endTime).getTime() - nowMs;

  const liveOt = isFinished
    ? {
        extraMinutes: booking.overtimeMinutes,
        billableMinutes: Math.max(0, booking.overtimeMinutes - config.gracePeriodMinutes),
        inGracePeriod: false,
        overtimeFee: booking.overtimeFee,
      }
    : calculateOvertime({
        endTimeIso: booking.endTime,
        nowMs,
        appliedDynamicRate: booking.appliedDynamicRate,
        gracePeriodMinutes: config.gracePeriodMinutes,
        overtimeSurgeFactor: config.overtimeSurgeFactor,
      });

  const liveGrandTotal = booking.baseTotal + liveOt.overtimeFee;
  const isOvertime = !isFinished && liveOt.extraMinutes > config.gracePeriodMinutes;
  const isGrace = !isFinished && liveOt.inGracePeriod;

  const handleCheckout = () => {
    const done = completeCheckout(booking.id);
    if (done) onViewInvoice(done);
  };

  return (
    <div
      className={`rounded-2xl border bg-white shadow-card overflow-hidden transition-all ${
        isOvertime
          ? 'border-red-300 ring-1 ring-red-200'
          : isGrace
            ? 'border-amber-300 ring-1 ring-amber-200'
            : 'border-slate-200'
      }`}
    >
      {/* Top Pass Header with BrandLogo xs */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 bg-slate-50 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <BrandLogo variant="lockup" size="xs" surface="light" />
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
              isFinished
                ? 'bg-slate-200 text-slate-700'
                : isOvertime
                  ? 'bg-red-100 text-red-700'
                  : isGrace
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-emerald-100 text-emerald-700'
            }`}
          >
            <CheckCircle2 className="h-3 w-3" />
            {isFinished
              ? booking.status
              : isOvertime
                ? 'OVERTIME ALERT'
                : isGrace
                  ? 'GRACE PERIOD'
                  : 'VERIFIED BOOKING'}
          </span>
        </div>
        <span className="font-mono text-[11px] font-bold text-slate-500">
          {booking.id}
        </span>
      </div>

      {/* Overtime Alert Banner */}
      {isOvertime && (
        <div className="flex items-center justify-between gap-2 bg-red-600 px-4 py-2 text-xs font-bold text-white">
          <span className="inline-flex items-center gap-1.5">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            +{liveOt.extraMinutes}m past end ({config.gracePeriodMinutes}m grace → {liveOt.billableMinutes}m billable × {config.overtimeSurgeFactor}×)
          </span>
          <span className="font-extrabold shrink-0">+₹{liveOt.overtimeFee}</span>
        </div>
      )}

      {isGrace && (
        <div className="flex items-center justify-between gap-2 bg-amber-500 px-4 py-2 text-xs font-bold text-white">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4 shrink-0" />
            Inside {config.gracePeriodMinutes}-min grace period ({liveOt.extraMinutes}m elapsed • ₹0 fee)
          </span>
        </div>
      )}

      <div className="p-4 flex flex-col sm:flex-row gap-4 items-center sm:items-start">
        {/* Scannable QR Code */}
        <div className="shrink-0 rounded-2xl border-2 border-slate-100 bg-white p-2.5 shadow-sm text-center">
          <QRCodeSVG
            value={booking.qrToken}
            size={118}
            level="M"
            includeMargin={false}
          />
          <p className="mt-1.5 font-mono text-[9px] font-bold text-slate-400">
            SCAN AT GATE
          </p>
        </div>

        {/* Details, Large 4-digit OTP & Countdown */}
        <div className="flex-1 w-full space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h4 className="text-base font-extrabold text-sthavya-ink leading-tight">
                {booking.spaceTitle}
              </h4>
              <p className="mt-0.5 text-xs font-semibold text-slate-500">
                {booking.vehiclePlate} • {booking.vehicleType.toUpperCase()}
                {booking.bayLabel ? ` • Bay ${booking.bayLabel}` : ''} • {booking.city}
              </p>
            </div>
            <div className="rounded-xl bg-sthavya-blue-soft border border-indigo-200 px-3 py-1.5 text-center">
              <p className="text-[9px] font-extrabold uppercase tracking-wider text-sthavya-blue">
                Gate OTP
              </p>
              <p className="font-mono text-xl font-extrabold tracking-widest text-sthavya-ink leading-none mt-0.5">
                {booking.otpCode}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-2">
              <p className="text-[10px] font-bold uppercase text-slate-400">
                {isFinished ? 'Duration' : remainingMs < 0 ? 'Overtime' : 'Remaining'}
              </p>
              <p
                className={`mt-0.5 font-mono text-sm font-extrabold ${
                  isOvertime
                    ? 'text-red-600'
                    : isGrace
                      ? 'text-amber-600'
                      : 'text-sthavya-ink'
                }`}
              >
                {isFinished
                  ? `${booking.durationHours}h`
                  : formatCountdown(remainingMs)}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-2">
              <p className="text-[10px] font-bold uppercase text-slate-400">
                Base Fare
              </p>
              <p className="mt-0.5 text-sm font-extrabold text-sthavya-ink">
                ₹{booking.baseTotal}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-2">
              <p className="text-[10px] font-bold uppercase text-slate-400">
                Total Due
              </p>
              <p
                className={`mt-0.5 text-sm font-extrabold ${
                  liveOt.overtimeFee > 0 ? 'text-red-600' : 'text-emerald-700'
                }`}
              >
                ₹{liveGrandTotal}
              </p>
            </div>
          </div>

          {/* Interactive actions */}
          {!isFinished ? (
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => extendBooking(booking.id, 30)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <Plus className="h-3.5 w-3.5 text-sthavya-blue" />
                  Extend +30m
                </button>
                <button
                  type="button"
                  onClick={() => extendBooking(booking.id, 60)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <Plus className="h-3.5 w-3.5 text-sthavya-blue" />
                  Extend +1hr
                </button>
                <button
                  type="button"
                  onClick={() => simulateOvertime(booking.id, 25)}
                  className="inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-extrabold text-amber-800 hover:bg-amber-100 transition-colors"
                >
                  <Zap className="h-3.5 w-3.5" />
                  Simulate +25m Overtime
                </button>
              </div>
              <button
                type="button"
                onClick={handleCheckout}
                className={`w-full inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-extrabold text-white transition-colors ${
                  isOvertime
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-sthavya-ink hover:bg-sthavya-blue'
                }`}
              >
                <LogOut className="h-4 w-4" />
                Scan Exit &amp; Complete Checkout (₹{liveGrandTotal})
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onViewInvoice(booking)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-sthavya-blue hover:bg-indigo-50"
            >
              <ReceiptText className="h-4 w-4" />
              View Digital Invoice &amp; Split Receipt
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
