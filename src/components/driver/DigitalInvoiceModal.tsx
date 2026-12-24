'use client';

import React from 'react';
import { CheckCircle2, Printer, X } from 'lucide-react';
import { Booking } from '@/types/sthavya';
import { BrandLogo } from '@/components/common/BrandLogo';

export function DigitalInvoiceModal({
  booking,
  onClose,
}: {
  booking: Booking;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[2600] flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-md rounded-3xl bg-white shadow-float border border-slate-200 overflow-hidden animate-slide-up">
        <div className="flex items-center justify-between px-5 py-4 bg-slate-50 border-b border-slate-200">
          <BrandLogo variant="lockup" size="sm" surface="light" />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70"
            aria-label="Close invoice"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 inline-flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Digital Tax Invoice &amp; Split Receipt
              </p>
              <h3 className="text-lg font-extrabold text-sthavya-ink mt-0.5">
                {booking.spaceTitle}
              </h3>
              <p className="text-xs text-slate-500">
                {booking.id} • Ref: <span className="font-mono">{booking.txnRef}</span>
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Vehicle / City</span>
              <span className="font-bold text-sthavya-ink">
                {booking.vehiclePlate} • {booking.city}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Base Hourly Rate</span>
              <span className="font-semibold">₹{booking.baseHourlyRate}/hr</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Applied Dynamic Rate ({booking.demandLabel})</span>
              <span className="font-bold text-sthavya-blue">
                ₹{booking.appliedDynamicRate}/hr
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Base Fare ({booking.durationHours} hrs)</span>
              <span className="font-semibold">₹{booking.baseTotal}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">
                Overtime Charge ({booking.overtimeMinutes}m elapsed)
              </span>
              <span
                className={`font-bold ${
                  booking.overtimeFee > 0 ? 'text-red-600' : 'text-emerald-700'
                }`}
              >
                ₹{booking.overtimeFee}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-extrabold text-sthavya-ink">
              <span>Grand Total Paid ({booking.paymentMethod || 'UPI'})</span>
              <span>₹{booking.grandTotal}</span>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs space-y-1.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800">
              Automated Split-Payout Settlement
            </p>
            <div className="flex justify-between">
              <span className="text-emerald-900">
                Homeowner Host Payout ({100 - booking.commissionPercentApplied}%)
              </span>
              <span className="font-extrabold text-emerald-800">
                ₹{booking.hostShare.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-700">
                STHAVYA Platform Commission ({booking.commissionPercentApplied}%)
              </span>
              <span className="font-extrabold text-sthavya-blue">
                ₹{booking.platformCommission.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <Printer className="h-4 w-4" />
              Print Receipt
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl bg-sthavya-blue py-2.5 text-xs font-extrabold text-white hover:bg-sthavya-blue-hover"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
