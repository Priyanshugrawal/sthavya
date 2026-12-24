'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  Lock,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { calculateSplitPayout } from '@/lib/splitPayoutEngine';
import { useSthavya } from '@/lib/store';

export type UpiApp = 'GPay' | 'PhonePe' | 'Paytm' | 'UPI ID';

interface SimulatedUpiModalProps {
  amount: number;
  spaceTitle: string;
  vehiclePlate: string;
  durationHours: number;
  onCancel: () => void;
  onDone: () => void;
  onPaymentComplete: (method: UpiApp) => { txnRef?: string; otpCode?: string; ok: boolean };
}

const UPI_OPTIONS: { id: UpiApp; subtitle: string; badge: string }[] = [
  { id: 'GPay', subtitle: 'Instant UPI AutoPay', badge: 'G' },
  { id: 'PhonePe', subtitle: 'Fast Bank Transfer', badge: 'P' },
  { id: 'Paytm', subtitle: 'Wallet & UPI Linked', badge: 'Pt' },
  { id: 'UPI ID', subtitle: 'Custom VPA handle', badge: '@' },
];

export function SimulatedUpiModal({
  amount,
  spaceTitle,
  vehiclePlate,
  durationHours,
  onCancel,
  onDone,
  onPaymentComplete,
}: SimulatedUpiModalProps) {
  const { config } = useSthavya();
  const [selectedApp, setSelectedApp] = useState<UpiApp>('GPay');
  const [customUpi, setCustomUpi] = useState('driver@okaxis');
  const [phase, setPhase] = useState<'select' | 'processing' | 'success'>('select');
  const [receipt, setReceipt] = useState<{ txnRef: string; otpCode: string } | null>(null);

  const split = calculateSplitPayout(amount, config.commissionPercent);

  const handlePay = () => {
    setPhase('processing');
    window.setTimeout(() => {
      const result = onPaymentComplete(selectedApp);
      if (result.ok && result.txnRef) {
        setReceipt({
          txnRef: result.txnRef,
          otpCode: result.otpCode || '----',
        });
        setPhase('success');
      } else {
        setPhase('select');
      }
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-[2500] flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-md rounded-3xl bg-white shadow-float border border-slate-200 overflow-hidden animate-slide-up">
        {/* Merchant header with STHAVYA BrandLogo */}
        <div className="flex items-center justify-between px-5 py-4 bg-slate-50 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <BrandLogo variant="lockup" size="sm" surface="light" />
            <div className="border-l border-slate-200 pl-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Paying STHAVYA Marketplace
              </p>
              <p className="text-xs font-bold text-slate-700 truncate max-w-[170px]">
                {spaceTitle}
              </p>
            </div>
          </div>
          {phase === 'select' && (
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-sthavya-ink"
              aria-label="Cancel payment"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {phase === 'select' && (
          <div className="p-5 space-y-4">
            {/* Total Payable */}
            <div className="rounded-2xl bg-sthavya-ink text-white p-4 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-300">
                Total Payable • {durationHours} hr • {vehiclePlate}
              </p>
              <p className="mt-1 text-3xl font-extrabold tracking-tight">₹{amount}</p>
              <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                <ShieldCheck className="h-3 w-3" />
                {100 - config.commissionPercent}% (₹{split.hostShare}) goes directly to Homeowner • {config.commissionPercent}% (₹{split.platformCommission}) STHAVYA fee
              </p>
            </div>

            {/* Simulated UPI App Options */}
            <div className="space-y-2">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                Select Payment Mode (Simulated UPI Sandbox)
              </p>
              <div className="grid grid-cols-2 gap-2">
                {UPI_OPTIONS.map((opt) => {
                  const active = selectedApp === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedApp(opt.id)}
                      className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all ${
                        active
                          ? 'border-sthavya-blue bg-sthavya-blue-soft/70 ring-1 ring-sthavya-blue'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <span
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                          active
                            ? 'bg-sthavya-blue text-white'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {opt.badge}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-sthavya-ink">
                          {opt.id}
                        </p>
                        <p className="text-[10px] text-slate-500 truncate">
                          {opt.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {selectedApp === 'UPI ID' && (
                <div className="pt-1">
                  <div className="relative">
                    <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={customUpi}
                      onChange={(e) => setCustomUpi(e.target.value)}
                      placeholder="yourname@okaxis"
                      className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-xs font-semibold focus:border-sthavya-blue focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handlePay}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-emerald-700 transition-colors"
            >
              <Lock className="h-4 w-4" />
              Pay ₹{amount} Now (Simulated)
            </button>
            <p className="text-center text-[10px] text-slate-400">
              Demo sandbox mode • No real money is debited • Writes live split-payout ledger
            </p>
          </div>
        )}

        {phase === 'processing' && (
          <div className="px-6 py-14 text-center">
            <Loader2 className="mx-auto h-12 w-12 text-sthavya-blue animate-spin" />
            <p className="mt-4 text-base font-extrabold text-sthavya-ink">
              Verifying {selectedApp} payment…
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Locking your bay &amp; generating encrypted QR + OTP pass
            </p>
          </div>
        )}

        {phase === 'success' && receipt && (
          <div className="px-6 py-8 text-center space-y-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-10 w-10" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-sthavya-ink">
                Payment Successful!
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Reference: <strong className="font-mono text-sthavya-ink">{receipt.txnRef}</strong>
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-600">Gate Entry OTP</span>
                <span className="font-mono font-extrabold text-lg text-emerald-700 leading-none">
                  {receipt.otpCode}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Host Share ({100 - config.commissionPercent}%)</span>
                <span className="font-bold text-slate-800">₹{split.hostShare}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">STHAVYA Fee ({config.commissionPercent}%)</span>
                <span className="font-bold text-sthavya-blue">₹{split.platformCommission}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onDone}
              className="w-full rounded-xl bg-sthavya-blue py-3 text-sm font-extrabold text-white hover:bg-sthavya-blue-hover transition-colors"
            >
              View Live QR Pass
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
