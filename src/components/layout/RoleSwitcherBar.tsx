'use client';

import React from 'react';
import {
  Car,
  Home,
  MapPin,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useSthavya } from '@/lib/store';
import { CITY_PRESETS, CityName, UserRole } from '@/types/sthavya';
import { BrandLogo } from '@/components/common/BrandLogo';

interface RoleSwitcherBarProps {
  showHeroToggle?: boolean;
  onShowLanding?: () => void;
}

const ROLES: { id: UserRole; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'driver', label: 'Driver', icon: Car },
  { id: 'host', label: 'Host', icon: Home },
  { id: 'admin', label: 'Admin', icon: ShieldCheck },
];

export function RoleSwitcherBar({
  onShowLanding,
}: RoleSwitcherBarProps) {
  const { role, setRole, selectedCity, setSelectedCity, spaces, resetDemoData } =
    useSthavya();

  const pendingCount = spaces.filter((s) => s.approvalStatus === 'pending').length;

  return (
    <header className="sticky top-0 z-[1000] border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between gap-2 px-3 sm:px-5">
        {/* Brand Logo pinned top-left */}
        <button
          type="button"
          onClick={() => {
            setRole('driver');
            onShowLanding?.();
          }}
          className="flex items-center gap-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-sthavya-blue/30 shrink-0"
          aria-label="STHAVYA Home"
        >
          <BrandLogo variant="lockup" size="sm" surface="light" />
          <span className="hidden lg:inline-flex items-center gap-1 rounded-full bg-sthavya-blue-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sthavya-blue">
            <Sparkles className="h-3 w-3" />
            i-HUB Pilot
          </span>
        </button>

        {/* Center Pitch Role Segmented Toggle */}
        <nav
          aria-label="Role switcher"
          className="flex items-center rounded-xl bg-slate-100 p-1 border border-slate-200/70"
        >
          {ROLES.map((item) => {
            const Icon = item.icon;
            const active = role === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setRole(item.id)}
                className={`relative flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3.5 py-1.5 text-xs font-bold transition-all ${
                  active
                    ? 'bg-sthavya-blue text-white shadow-sm'
                    : 'text-slate-600 hover:text-sthavya-ink'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{item.label}</span>
                {item.id === 'admin' && pendingCount > 0 && (
                  <span
                    className={`inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-extrabold ${
                      active
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-amber-500 text-white'
                    }`}
                  >
                    {pendingCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Quick Controls: City Jump + Demo Reset */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1">
            <MapPin className="h-3.5 w-3.5 text-sthavya-blue shrink-0" />
            <label htmlFor="city-jump-select" className="sr-only">
              Jump to city
            </label>
            <select
              id="city-jump-select"
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value as CityName)}
              className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
            >
              {(Object.keys(CITY_PRESETS) as CityName[]).map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={resetDemoData}
            title="Reset demo data to initial seed state"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-sthavya-ink transition-colors"
            aria-label="Reset demo data"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
