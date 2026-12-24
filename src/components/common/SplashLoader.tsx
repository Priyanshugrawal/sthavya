'use client';

import React, { useEffect, useState } from 'react';
import { BrandLogo } from './BrandLogo';

export function SplashLoader() {
  const [phase, setPhase] = useState<'visible' | 'fading' | 'done'>('visible');

  useEffect(() => {
    const t1 = window.setTimeout(() => setPhase('fading'), 550);
    const t2 = window.setTimeout(() => setPhase('done'), 900);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  if (phase === 'done') return null;

  return (
    <button
      type="button"
      aria-label="Skip intro"
      onClick={() => setPhase('done')}
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-white transition-opacity duration-300 ${
        phase === 'fading' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="relative flex items-center justify-center">
        <div className="h-36 w-36 rounded-full border-4 border-slate-100 border-t-sthavya-blue animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <BrandLogo variant="mark" size="xl" surface="light" />
        </div>
      </div>
      <div className="mt-5 text-center">
        <p className="text-2xl font-extrabold uppercase tracking-[0.18em] text-sthavya-ink">
          STHAVYA
        </p>
        <p className="mt-1 text-xs font-medium text-slate-500">
          Smart P2P Parking • Bhilai • Durg • Raipur
        </p>
      </div>
    </button>
  );
}
