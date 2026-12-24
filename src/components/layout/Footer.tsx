'use client';

import React from 'react';
import { BrandLogo } from '@/components/common/BrandLogo';

export function Footer() {
  return (
    <footer className="bg-sthavya-ink text-slate-300 border-t border-slate-800 mt-auto">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
          <BrandLogo variant="lockup" size="sm" surface="dark" />
          <p className="text-xs text-slate-400 leading-relaxed max-w-md">
            Smart Peer-to-Peer Residential Parking Marketplace • Pilot: Bhilai, Durg &amp; Raipur
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
          <span className="rounded-full border border-slate-700 px-2.5 py-1">
            i-HUB Chhattisgarh Showcase
          </span>
          <span className="rounded-full border border-slate-700 px-2.5 py-1">
            Offline-First PWA
          </span>
        </div>
      </div>
    </footer>
  );
}
