'use client';

import React from 'react';

export interface BrandLogoProps {
  variant?: 'lockup' | 'mark' | 'stacked';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  surface?: 'light' | 'dark';
  className?: string;
}

const SIZE_MAP = {
  xs: { mark: 'w-6 h-6', badgePad: 'p-1', text: 'text-sm tracking-[0.12em]', sub: 'text-[9px]' },
  sm: { mark: 'w-7 h-7', badgePad: 'p-1', text: 'text-base tracking-[0.12em]', sub: 'text-[10px]' },
  md: { mark: 'w-9 h-9', badgePad: 'p-1.5', text: 'text-lg tracking-[0.13em]', sub: 'text-[11px]' },
  lg: { mark: 'w-12 h-12', badgePad: 'p-1.5', text: 'text-2xl tracking-[0.14em]', sub: 'text-xs' },
  xl: { mark: 'w-16 h-16', badgePad: 'p-2', text: 'text-3xl tracking-[0.16em]', sub: 'text-xs' },
};

/**
 * Reusable STHAVYA Brand Logo.
 * Enforces the critical contrast rule: because the lower curve of Sthavya_Logo.png
 * is solid black, surface="dark" always wraps the mark in a crisp white rounded badge.
 */
export function BrandLogo({
  variant = 'lockup',
  size = 'md',
  surface = 'light',
  className = '',
}: BrandLogoProps) {
  const s = SIZE_MAP[size];
  const isDark = surface === 'dark';

  const markNode = (
    <span
      className={`inline-flex shrink-0 items-center justify-center ${
        isDark ? `bg-white rounded-lg ${s.badgePad} shadow-sm` : ''
      }`}
    >
      <img
        src="/assets/Sthavya_Logo.png"
        alt="STHAVYA"
        className={`${s.mark} aspect-square object-contain select-none`}
        draggable={false}
      />
    </span>
  );

  if (variant === 'mark') {
    return <span className={`inline-flex items-center ${className}`}>{markNode}</span>;
  }

  if (variant === 'stacked') {
    return (
      <div className={`inline-flex flex-col items-center text-center gap-2 ${className}`}>
        {markNode}
        <div className="leading-none">
          <span
            className={`block font-extrabold uppercase ${s.text} ${
              isDark ? 'text-white' : 'text-sthavya-ink'
            }`}
          >
            STHAVYA
          </span>
          <span
            className={`block mt-1 font-medium ${s.sub} ${
              isDark ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            Smart P2P Parking
          </span>
        </div>
      </div>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {markNode}
      <span
        className={`font-extrabold uppercase leading-none ${s.text} ${
          isDark ? 'text-white' : 'text-sthavya-ink'
        }`}
      >
        STHAVYA
      </span>
    </span>
  );
}
