'use client';

import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Printer, ShieldCheck, X } from 'lucide-react';
import { ParkingSpace } from '@/types/sthavya';
import { BrandLogo } from '@/components/common/BrandLogo';

export function PrintableGateQR({
  space,
  onClose,
}: {
  space: ParkingSpace;
  onClose: () => void;
}) {
  const qrPayload = `STHAVYA_GATE|${space.id}|${space.city}|${space.carCapacity}C-${space.bikeCapacity}B`;

  return (
    <div className="fixed inset-0 z-[2700] flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-md space-y-3">
        {/* Modal Actions (hidden on print) */}
        <div className="flex items-center justify-between gap-2 text-white print:hidden">
          <p className="text-sm font-bold">Printable A5 Gate QR Standee</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sthavya-blue px-3.5 py-2 text-xs font-extrabold text-white hover:bg-sthavya-blue-hover"
            >
              <Printer className="h-4 w-4" />
              Print Sign
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-white/15 p-2 hover:bg-white/25"
              aria-label="Close printable gate QR"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable A5 Card */}
        <div
          id="sthavya-printable-gate-qr"
          className="rounded-3xl border-4 border-sthavya-blue bg-white p-7 text-center shadow-float space-y-5"
        >
          <div className="flex flex-col items-center gap-2">
            <BrandLogo variant="lockup" size="md" surface="light" />
            <div className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
              <ShieldCheck className="h-4 w-4" />
              VERIFIED STHAVYA PARKING
            </div>
          </div>

          <div>
            <h3 className="text-xl font-extrabold text-sthavya-ink leading-tight">
              {space.title}
            </h3>
            <p className="text-xs font-medium text-slate-500 mt-1">
              {space.address}
            </p>
          </div>

          {/* QR Code with centered STHAVYA logo cutout */}
          <div className="relative mx-auto inline-flex items-center justify-center rounded-2xl border-2 border-slate-200 bg-white p-4 shadow-sm">
            <QRCodeSVG value={qrPayload} size={196} level="H" includeMargin={false} />
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="rounded-lg bg-white p-1.5 shadow-md border border-slate-100">
                <img
                  src="/assets/Sthavya_Logo.png"
                  alt="STHAVYA"
                  className="h-9 w-9 object-contain"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl bg-slate-50 border border-slate-200 py-2 px-3">
              <p className="text-[10px] font-bold uppercase text-slate-400">
                Space ID
              </p>
              <p className="font-mono font-extrabold text-sthavya-ink mt-0.5 truncate">
                {space.id.toUpperCase()}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 py-2 px-3">
              <p className="text-[10px] font-bold uppercase text-slate-400">
                Capacity
              </p>
              <p className="font-extrabold text-sthavya-ink mt-0.5">
                {space.carCapacity} Cars | {space.bikeCapacity} Bikes
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-sthavya-blue py-3 text-white">
            <p className="text-sm font-extrabold uppercase tracking-widest">
              SCAN TO CHECK-IN / CHECK-OUT
            </p>
            <p className="text-[10px] text-indigo-100 mt-0.5">
              QR + 4-Digit OTP Verified Access • Bhilai • Durg • Raipur
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
