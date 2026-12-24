'use client';

import React, { Suspense, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Bike,
  Box,
  Camera,
  Car,
  Clock,
  ExternalLink,
  Image as ImageIcon,
  Info,
  MapPin,
  Navigation,
  ShieldCheck,
  Star,
  TrendingUp,
  Umbrella,
  X,
  Zap,
} from 'lucide-react';
import { ParkingBay, ParkingSpace, VehicleType } from '@/types/sthavya';
import { useSthavya } from '@/lib/store';
import { calculateDynamicPrice } from '@/lib/pricingEngine';
import { buildSpaceBays, checkSlotAvailability } from '@/lib/slotLockEngine';
import {
  estimateDriveMinutes,
  formatDistance,
  getGoogleMapsNavUrl,
  haversineDistanceKm,
} from '@/lib/geoUtils';
import { FALLBACK_SPACE_SVG } from '@/lib/seedData';
import { ThreeSkeleton } from '@/components/three/ThreeCanvasGuard';

const BaySelector3D = dynamic(
  () => import('@/components/three/BaySelector3D'),
  { ssr: false, loading: () => <ThreeSkeleton className="h-64" /> }
);

interface SpaceDetailSheetProps {
  space: ParkingSpace;
  initialVehicleType?: VehicleType;
  initialMediaTab?: 'photo' | '3d';
  onClose: () => void;
  onProceedToBook: (params: {
    space: ParkingSpace;
    vehicleType: VehicleType;
    selectedBay: ParkingBay | null;
  }) => void;
}

export function SpaceDetailSheet({
  space,
  initialVehicleType = 'car',
  initialMediaTab = 'photo',
  onClose,
  onProceedToBook,
}: SpaceDetailSheetProps) {
  const { spaces, bookings, config, userLocation } = useSthavya();
  const [mediaTab, setMediaTab] = useState<'photo' | '3d'>(initialMediaTab);
  const [vehicleType, setVehicleType] = useState<VehicleType>(initialVehicleType);
  const [selectedBayId, setSelectedBayId] = useState<string | null>(null);
  const [showPricingTip, setShowPricingTip] = useState(false);

  const bays = useMemo(() => buildSpaceBays(space, bookings), [space, bookings]);

  const nowIso = new Date().toISOString();
  const plus1hIso = new Date(Date.now() + 3600000).toISOString();

  const carAvail = useMemo(
    () =>
      checkSlotAvailability({
        space,
        vehicleType: 'car',
        requestedStartIso: nowIso,
        requestedEndIso: plus1hIso,
        bookings,
      }),
    [space, bookings, nowIso, plus1hIso]
  );

  const bikeAvail = useMemo(
    () =>
      checkSlotAvailability({
        space,
        vehicleType: 'bike',
        requestedStartIso: nowIso,
        requestedEndIso: plus1hIso,
        bookings,
      }),
    [space, bookings, nowIso, plus1hIso]
  );

  const activeAvail = vehicleType === 'car' ? carAvail : bikeAvail;
  const baseRate = vehicleType === 'car' ? space.baseRateCar : space.baseRateBike;

  const quote = useMemo(
    () =>
      calculateDynamicPrice({
        city: space.city,
        vehicleType,
        baseRate,
        spaces,
        bookings,
        config,
      }),
    [space.city, vehicleType, baseRate, spaces, bookings, config]
  );

  const distanceData = useMemo(() => {
    if (!userLocation) return null;
    const km = haversineDistanceKm(
      userLocation.lat,
      userLocation.lng,
      space.lat,
      space.lng
    );
    return {
      label: formatDistance(km),
      eta: estimateDriveMinutes(km),
    };
  }, [userLocation, space.lat, space.lng]);

  const selectedBay = bays.find((b) => b.id === selectedBayId) || null;

  const handleSelectBay = (bay: ParkingBay) => {
    setSelectedBayId(bay.id);
    if (bay.type !== vehicleType) {
      setVehicleType(bay.type);
    }
  };

  const demandBadgeColor =
    quote.demandLabel === 'Peak Demand'
      ? 'bg-amber-50 text-amber-800 border-amber-200'
      : quote.demandLabel === 'Low Demand'
        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
        : 'bg-indigo-50 text-sthavya-blue border-indigo-200';

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden animate-slide-up">
      {/* Header toggle strip: [ Real Photo ] | [ 3D Bay View ] */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-b border-slate-100 bg-slate-50/70">
        <div className="inline-flex rounded-xl bg-white p-1 border border-slate-200 shadow-sm">
          <button
            type="button"
            onClick={() => setMediaTab('photo')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
              mediaTab === 'photo'
                ? 'bg-sthavya-ink text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ImageIcon className="h-3.5 w-3.5" />
            Real Photo
          </button>
          <button
            type="button"
            onClick={() => setMediaTab('3d')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
              mediaTab === '3d'
                ? 'bg-sthavya-blue text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Box className="h-3.5 w-3.5" />
            3D Bay View
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-sthavya-ink"
          aria-label="Close space details"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Scrollable content body */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
        {/* Media Viewport */}
        {mediaTab === 'photo' ? (
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-slate-100 border border-slate-200">
            <img
              src={space.photoUrl}
              alt={space.title}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = FALLBACK_SPACE_SVG;
              }}
              className="h-full w-full object-cover"
            />
            <div className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-extrabold text-emerald-700 shadow-sm">
              <ShieldCheck className="h-3.5 w-3.5" />
              STHAVYA Verified
            </div>
            <button
              type="button"
              onClick={() => setMediaTab('3d')}
              className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-xl bg-sthavya-blue/95 px-3 py-1.5 text-[11px] font-bold text-white shadow-float hover:bg-sthavya-blue-hover transition-colors"
            >
              <Box className="h-3.5 w-3.5" />
              Inspect in 3D &amp; Pick Slot
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <Suspense fallback={<ThreeSkeleton className="h-64" />}>
              <BaySelector3D
                space={space}
                bays={bays}
                selectedVehicleType={vehicleType}
                selectedBayId={selectedBayId}
                onSelectBay={handleSelectBay}
              />
            </Suspense>
            {/* Quick accessible 2D bay selector pills below 3D canvas */}
            <div className="flex flex-wrap items-center gap-1.5">
              {bays.map((bay) => {
                const isSelected = selectedBayId === bay.id;
                const isAvailable = bay.status === 'available';
                return (
                  <button
                    key={bay.id}
                    type="button"
                    disabled={!isAvailable}
                    onClick={() => handleSelectBay(bay)}
                    className={`rounded-lg px-2 py-1 text-[11px] font-extrabold border transition-all ${
                      isSelected
                        ? 'bg-sthavya-blue text-white border-sthavya-blue'
                        : !isAvailable
                          ? 'bg-slate-100 text-slate-400 border-slate-200 line-through cursor-not-allowed'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                    }`}
                  >
                    {bay.label} ({bay.type === 'car' ? 'Car' : 'Bike'})
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Title, Rating & Location */}
        <div>
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-lg font-extrabold text-sthavya-ink leading-tight">
                {space.title}
              </h3>
              <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-sthavya-blue" />
                <span>{space.address}</span>
              </p>
            </div>
            <div className="inline-flex items-center gap-1 rounded-lg bg-amber-50 border border-amber-200 px-2 py-1 shrink-0">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
              <span className="text-xs font-extrabold text-amber-900">
                {space.rating.toFixed(1)}
              </span>
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-600">
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1">
              <Clock className="h-3 w-3 text-slate-500" />
              {space.operatingHours}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1">
              Area: {space.dimensions}
            </span>
            {distanceData && (
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 text-sthavya-blue px-2.5 py-1 font-bold">
                <Navigation className="h-3 w-3" />
                {distanceData.label} • ~{distanceData.eta} min
              </span>
            )}
            <a
              href={getGoogleMapsNavUrl(space.lat, space.lng)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 px-2.5 py-1 text-sthavya-blue font-bold hover:bg-slate-50"
            >
              Directions
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        {/* Vehicle type & live capacity picker */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setVehicleType('car');
              setSelectedBayId(null);
            }}
            className={`rounded-xl border p-2.5 text-left transition-all ${
              vehicleType === 'car'
                ? 'border-sthavya-blue bg-sthavya-blue-soft/60 ring-1 ring-sthavya-blue'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-sthavya-ink">
                <Car className="h-4 w-4 text-sthavya-blue" />
                4-Wheeler
              </span>
              <span
                className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full ${
                  carAvail.isFull
                    ? 'bg-red-100 text-red-700'
                    : 'bg-emerald-100 text-emerald-700'
                }`}
              >
                {carAvail.remainingSlots}/{space.carCapacity} Open
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Base ₹{space.baseRateCar}/hr
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              setVehicleType('bike');
              setSelectedBayId(null);
            }}
            className={`rounded-xl border p-2.5 text-left transition-all ${
              vehicleType === 'bike'
                ? 'border-sthavya-blue bg-sthavya-blue-soft/60 ring-1 ring-sthavya-blue'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-sthavya-ink">
                <Bike className="h-4 w-4 text-sthavya-blue" />
                2-Wheeler
              </span>
              <span
                className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full ${
                  bikeAvail.isFull
                    ? 'bg-red-100 text-red-700'
                    : 'bg-emerald-100 text-emerald-700'
                }`}
              >
                {bikeAvail.remainingSlots}/{space.bikeCapacity} Open
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Base ₹{space.baseRateBike}/hr
            </p>
          </button>
        </div>

        {/* Dynamic pricing explainability card */}
        <div className={`rounded-xl border p-3 ${demandBadgeColor}`}>
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5">
                <TrendingUp className="h-3.5 w-3.5" />
                <span className="text-xs font-extrabold uppercase tracking-wider">
                  {quote.demandLabel}
                  {quote.isSurge ? ' ⚡' : ''}
                </span>
                <button
                  type="button"
                  onClick={() => setShowPricingTip((p) => !p)}
                  className="opacity-75 hover:opacity-100"
                  aria-label="Explain dynamic rate"
                >
                  <Info className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-1 text-[11px] font-semibold opacity-90">
                {quote.explanation}
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-xl font-extrabold leading-none">
                ₹{quote.dynamicHourlyRate}
                <span className="text-xs font-semibold opacity-75">/hr</span>
              </p>
              {quote.dynamicHourlyRate !== quote.baseRate && (
                <p className="mt-0.5 text-[10px] line-through opacity-70">
                  Base ₹{quote.baseRate}/hr
                </p>
              )}
            </div>
          </div>
          {showPricingTip && (
            <p className="mt-2 pt-2 border-t border-current/15 text-[11px] leading-snug opacity-90">
              Multiplier = clamp(0.85 + 0.50 × {quote.occupancyPercent}% city occupancy, {config.minDemandMultiplier}–{config.maxDemandMultiplier}) = {quote.multiplier}×
            </p>
          )}
        </div>

        {/* Amenities */}
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">
            Verified Amenities
          </p>
          <div className="flex flex-wrap gap-1.5">
            {space.amenities.map((am) => (
              <span
                key={am}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700"
              >
                {am === 'CCTV' && <Camera className="h-3.5 w-3.5 text-sthavya-blue" />}
                {am === 'Covered' && <Umbrella className="h-3.5 w-3.5 text-sthavya-blue" />}
                {am === 'EV Socket' && <Zap className="h-3.5 w-3.5 text-emerald-600" />}
                {am === 'Security Gate' && <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />}
                {am}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Sticky Footer CTA */}
      <div className="p-3.5 border-t border-slate-200 bg-white flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        {selectedBay && (
          <span className="inline-flex items-center justify-center rounded-xl bg-sthavya-blue-soft px-2.5 py-2 text-xs font-extrabold text-sthavya-blue shrink-0">
            Bay {selectedBay.label}
          </span>
        )}
        <button
          type="button"
          disabled={activeAvail.isFull}
          onClick={() =>
            onProceedToBook({
              space,
              vehicleType,
              selectedBay,
            })
          }
          className="flex-1 rounded-xl bg-sthavya-blue px-4 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-sthavya-blue-hover transition-all disabled:bg-slate-300 disabled:text-slate-600 disabled:cursor-not-allowed"
        >
          {activeAvail.isFull
            ? 'Slot Full for Selected Window'
            : `Book Now • ₹${quote.dynamicHourlyRate}/hr`}
        </button>
      </div>
    </div>
  );
}
