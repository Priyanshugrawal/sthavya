'use client';

import React, { useMemo } from 'react';
import {
  Camera,
  Car,
  Bike,
  Filter,
  IndianRupee,
  Search,
  Umbrella,
  Zap,
  CheckCircle2,
} from 'lucide-react';
import { VehicleType } from '@/types/sthavya';

export interface DriverFilters {
  query: string;
  vehicleType: VehicleType | 'all';
  cctvOnly: boolean;
  coveredOnly: boolean;
  maxPrice: number | null; // e.g., 30 or 35
  availableNowOnly: boolean;
}

interface FilterBarProps {
  filters: DriverFilters;
  onChange: (next: DriverFilters) => void;
  totalMatching: number;
}

export function FilterBar({ filters, onChange, totalMatching }: FilterBarProps) {
  const activeFilterCount = useMemo(() => {
    let n = 0;
    if (filters.vehicleType !== 'all') n++;
    if (filters.cctvOnly) n++;
    if (filters.coveredOnly) n++;
    if (filters.maxPrice !== null) n++;
    if (filters.availableNowOnly) n++;
    return n;
  }, [filters]);

  return (
    <div className="space-y-2.5">
      {/* Search + Live count badge */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={filters.query}
            onChange={(e) => onChange({ ...filters, query: e.target.value })}
            placeholder="Search locality (e.g. Shankar Nagar, Pandri, Civic Centre)"
            className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2.5 text-sm font-medium text-sthavya-ink placeholder:text-slate-400 shadow-sm focus:border-sthavya-blue focus:outline-none focus:ring-2 focus:ring-sthavya-blue/20"
          />
        </div>
        <div className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2.5 text-xs font-extrabold text-emerald-700 whitespace-nowrap shrink-0">
          <CheckCircle2 className="h-3.5 w-3.5" />
          {totalMatching} verified {totalMatching === 1 ? 'spot' : 'spots'}
        </div>
      </div>

      {/* Horizontal scrollable filter chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        <button
          type="button"
          onClick={() => onChange({ ...filters, vehicleType: 'all' })}
          className={`shrink-0 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold border transition-all ${
            filters.vehicleType === 'all'
              ? 'bg-sthavya-ink text-white border-sthavya-ink'
              : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
          }`}
        >
          <Filter className="h-3 w-3" />
          All
        </button>

        <button
          type="button"
          onClick={() =>
            onChange({
              ...filters,
              vehicleType: filters.vehicleType === 'car' ? 'all' : 'car',
            })
          }
          className={`shrink-0 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold border transition-all ${
            filters.vehicleType === 'car'
              ? 'bg-sthavya-blue text-white border-sthavya-blue'
              : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
          }`}
        >
          <Car className="h-3.5 w-3.5" />
          4-Wheeler
        </button>

        <button
          type="button"
          onClick={() =>
            onChange({
              ...filters,
              vehicleType: filters.vehicleType === 'bike' ? 'all' : 'bike',
            })
          }
          className={`shrink-0 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold border transition-all ${
            filters.vehicleType === 'bike'
              ? 'bg-sthavya-blue text-white border-sthavya-blue'
              : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
          }`}
        >
          <Bike className="h-3.5 w-3.5" />
          2-Wheeler
        </button>

        <button
          type="button"
          onClick={() => onChange({ ...filters, cctvOnly: !filters.cctvOnly })}
          className={`shrink-0 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold border transition-all ${
            filters.cctvOnly
              ? 'bg-sthavya-blue text-white border-sthavya-blue'
              : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
          }`}
        >
          <Camera className="h-3.5 w-3.5" />
          CCTV Verified
        </button>

        <button
          type="button"
          onClick={() => onChange({ ...filters, coveredOnly: !filters.coveredOnly })}
          className={`shrink-0 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold border transition-all ${
            filters.coveredOnly
              ? 'bg-sthavya-blue text-white border-sthavya-blue'
              : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
          }`}
        >
          <Umbrella className="h-3.5 w-3.5" />
          Covered
        </button>

        <button
          type="button"
          onClick={() =>
            onChange({
              ...filters,
              maxPrice: filters.maxPrice === 35 ? null : 35,
            })
          }
          className={`shrink-0 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold border transition-all ${
            filters.maxPrice === 35
              ? 'bg-emerald-600 text-white border-emerald-600'
              : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
          }`}
        >
          <IndianRupee className="h-3 w-3" />
          Under ₹35/hr
        </button>

        <button
          type="button"
          onClick={() =>
            onChange({ ...filters, availableNowOnly: !filters.availableNowOnly })
          }
          className={`shrink-0 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold border transition-all ${
            filters.availableNowOnly
              ? 'bg-emerald-600 text-white border-emerald-600'
              : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
          }`}
        >
          <Zap className="h-3.5 w-3.5" />
          Available Now
        </button>

        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={() =>
              onChange({
                query: '',
                vehicleType: 'all',
                cctvOnly: false,
                coveredOnly: false,
                maxPrice: null,
                availableNowOnly: false,
              })
            }
            className="shrink-0 rounded-full px-2.5 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50"
          >
            Clear ({activeFilterCount})
          </button>
        )}
      </div>
    </div>
  );
}
