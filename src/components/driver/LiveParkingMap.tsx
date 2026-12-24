'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  MapContainer,
  Marker,
  Polyline,
  TileLayer,
  ZoomControl,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import { Crosshair, Loader2, Navigation } from 'lucide-react';
import {
  CITY_PRESETS,
  CityName,
  DynamicPriceQuote,
  ParkingSpace,
  VehicleType,
} from '@/types/sthavya';
import { useSthavya } from '@/lib/store';
import { calculateDynamicPrice } from '@/lib/pricingEngine';
import { checkSlotAvailability } from '@/lib/slotLockEngine';
import {
  estimateDriveMinutes,
  formatDistance,
  haversineDistanceKm,
} from '@/lib/geoUtils';

interface LiveParkingMapProps {
  spaces: ParkingSpace[];
  selectedSpaceId: string | null;
  onSelectSpace: (space: ParkingSpace) => void;
  vehicleFilter: VehicleType;
}

function MapFlyController({
  center,
  zoom,
}: {
  center: [number, number];
  zoom: number;
}) {
  const map = useMap();
  const prevRef = useRef<string>('');

  useEffect(() => {
    const key = `${center[0].toFixed(4)},${center[1].toFixed(4)},${zoom}`;
    if (prevRef.current !== key) {
      prevRef.current = key;
      map.flyTo(center, zoom, { duration: 0.9 });
    }
  }, [center, zoom, map]);

  return null;
}

function createPricePinIcon(params: {
  label: string;
  bgHex: string;
  textHex: string;
  dotHex: string;
  isSelected: boolean;
  isSurge: boolean;
  isFull: boolean;
}) {
  const { label, bgHex, textHex, dotHex, isSelected, isSurge, isFull } = params;
  const surgeBadge = isSurge && !isFull
    ? `<span style="background:#7C3AED;color:#fff;font-size:10px;padding:1px 4px;border-radius:999px;margin-left:2px;">⚡</span>`
    : '';

  const html = `
    <div class="sthavya-pin-wrapper ${isSelected ? 'is-selected' : ''}">
      <div class="sthavya-pin-pill" style="background:${bgHex};color:${textHex};">
        <span class="sthavya-pin-pulse" style="background:${dotHex};color:${dotHex};"></span>
        <span>${label}</span>
        ${surgeBadge}
      </div>
      <div class="sthavya-pin-arrow" style="border-top-color:${bgHex};"></div>
    </div>
  `;

  return L.divIcon({
    className: 'sthavya-pin-icon',
    html,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

function createUserBeaconIcon() {
  return L.divIcon({
    className: 'sthavya-pin-icon',
    html: `<div class="sthavya-user-beacon" style="transform:translate(-50%,-50%)"></div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

export default function LiveParkingMap({
  spaces,
  selectedSpaceId,
  onSelectSpace,
  vehicleFilter,
}: LiveParkingMapProps) {
  const {
    bookings,
    spaces: allSpaces,
    config,
    selectedCity,
    setSelectedCity,
    userLocation,
    setUserLocation,
    pushToast,
  } = useSthavya();

  const [locating, setLocating] = useState(false);
  const [flyTarget, setFlyTarget] = useState<{
    center: [number, number];
    zoom: number;
  }>(() => ({
    center: [CITY_PRESETS[selectedCity].lat, CITY_PRESETS[selectedCity].lng],
    zoom: CITY_PRESETS[selectedCity].zoom,
  }));
  const watchIdRef = useRef<number | null>(null);

  // Sync map fly target when RoleSwitcher city dropdown changes
  useEffect(() => {
    const preset = CITY_PRESETS[selectedCity];
    setFlyTarget({ center: [preset.lat, preset.lng], zoom: preset.zoom });
  }, [selectedCity]);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  const handleLocateMe = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      pushToast({
        title: 'GPS unavailable',
        description: 'Using Bhilai Civic Centre as simulated GPS anchor.',
        variant: 'info',
      });
      const fallback = { lat: 21.2118, lng: 81.3742 };
      setUserLocation(fallback);
      setFlyTarget({ center: [fallback.lat, fallback.lng], zoom: 15 });
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(coords);
        setFlyTarget({ center: [coords.lat, coords.lng], zoom: 15 });
        setLocating(false);
        pushToast({
          title: 'Live GPS locked',
          description: 'Distances & ETAs recalculated from your position.',
          variant: 'success',
        });

        // Start watching position cleanly
        if (watchIdRef.current === null) {
          watchIdRef.current = navigator.geolocation.watchPosition(
            (update) => {
              setUserLocation({
                lat: update.coords.latitude,
                lng: update.coords.longitude,
              });
            },
            () => {},
            { enableHighAccuracy: true, maximumAge: 20000 }
          );
        }
      },
      () => {
        setLocating(false);
        // Pitch-safe fallback anchor in Bhilai so presenters never hit a dead button indoors
        const fallback = {
          lat: CITY_PRESETS[selectedCity].lat + 0.0028,
          lng: CITY_PRESETS[selectedCity].lng - 0.0032,
        };
        setUserLocation(fallback);
        setFlyTarget({ center: [fallback.lat, fallback.lng], zoom: 14 });
        pushToast({
          title: 'Demo GPS Anchor Active',
          description: `Live GPS blocked indoors — anchored near ${selectedCity} center.`,
          variant: 'info',
        });
      },
      { enableHighAccuracy: true, timeout: 7000 }
    );
  };

  const selectedSpace = spaces.find((s) => s.id === selectedSpaceId) || null;
  const userIcon = useMemo(() => createUserBeaconIcon(), []);

  const routeInfo = useMemo(() => {
    if (!userLocation || !selectedSpace) return null;
    const km = haversineDistanceKm(
      userLocation.lat,
      userLocation.lng,
      selectedSpace.lat,
      selectedSpace.lng
    );
    return {
      km,
      distanceLabel: formatDistance(km),
      etaMin: estimateDriveMinutes(km),
    };
  }, [userLocation, selectedSpace]);

  return (
    <div className="relative h-full w-full min-h-[380px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-card">
      <MapContainer
        center={[CITY_PRESETS.Bhilai.lat, CITY_PRESETS.Bhilai.lng]}
        zoom={14}
        className="h-full w-full z-10"
        zoomControl={false}
        scrollWheelZoom={true}
      >
        <ZoomControl position="topright" />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />

        <MapFlyController center={flyTarget.center} zoom={flyTarget.zoom} />

        {/* Live GPS beacon */}
        {userLocation && (
          <Marker
            position={[userLocation.lat, userLocation.lng]}
            icon={userIcon}
            zIndexOffset={1000}
          />
        )}

        {/* Dashed route polyline from live GPS to selected pinpoint */}
        {userLocation && selectedSpace && (
          <Polyline
            positions={[
              [userLocation.lat, userLocation.lng],
              [selectedSpace.lat, selectedSpace.lng],
            ]}
            pathOptions={{
              color: '#1E32B8',
              weight: 4,
              dashArray: '8 8',
              opacity: 0.85,
            }}
          />
        )}

        {/* Custom dynamic price/availability pinpoint markers (no logo inside pins!) */}
        {spaces.map((space) => {
          const baseRate =
            vehicleFilter === 'bike' ? space.baseRateBike : space.baseRateCar;
          const quote: DynamicPriceQuote = calculateDynamicPrice({
            city: space.city,
            vehicleType: vehicleFilter,
            baseRate,
            spaces: allSpaces,
            bookings,
            config,
          });
          const nowIso = new Date().toISOString();
          const inOneHourIso = new Date(Date.now() + 3600000).toISOString();
          const avail = checkSlotAvailability({
            space,
            vehicleType: vehicleFilter,
            requestedStartIso: nowIso,
            requestedEndIso: inOneHourIso,
            bookings,
          });

          const isSelected = space.id === selectedSpaceId;
          const isFull = avail.isFull || !space.isOpen;
          const isLimited = !isFull && avail.remainingSlots === 1;

          const bgHex = isSelected
            ? '#1E32B8'
            : isFull
              ? '#64748B'
              : isLimited
                ? '#F59E0B'
                : '#10B981';
          const textHex = '#FFFFFF';
          const dotHex = isFull ? '#CBD5E1' : '#FFFFFF';
          const label = isFull
            ? avail.nextFreeInMinutes
              ? `FULL • ${avail.nextFreeInMinutes}m`
              : 'FULL'
            : `₹${quote.dynamicHourlyRate}/hr`;

          const icon = createPricePinIcon({
            label,
            bgHex,
            textHex,
            dotHex,
            isSelected,
            isSurge: quote.isSurge,
            isFull,
          });

          return (
            <Marker
              key={`${space.id}-${label}-${isSelected}-${quote.isSurge}`}
              position={[space.lat, space.lng]}
              icon={icon}
              zIndexOffset={isSelected ? 900 : isFull ? 100 : 500}
              eventHandlers={{
                click: () => {
                  onSelectSpace(space);
                  setFlyTarget({ center: [space.lat, space.lng], zoom: 15 });
                },
              }}
            />
          );
        })}
      </MapContainer>

      {/* Top-left Demo City Switcher Pill Bar */}
      <div className="absolute top-3 left-3 z-[400] flex flex-wrap items-center gap-1 rounded-xl bg-white/95 p-1 shadow-float backdrop-blur-md border border-slate-200/90">
        {(Object.keys(CITY_PRESETS) as CityName[]).map((city) => {
          const active = selectedCity === city;
          return (
            <button
              key={city}
              type="button"
              onClick={() => {
                setSelectedCity(city);
                setFlyTarget({
                  center: [CITY_PRESETS[city].lat, CITY_PRESETS[city].lng],
                  zoom: CITY_PRESETS[city].zoom,
                });
              }}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                active
                  ? 'bg-sthavya-blue text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {city}
            </button>
          );
        })}
        <button
          type="button"
          onClick={handleLocateMe}
          disabled={locating}
          className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white hover:bg-sthavya-blue transition-colors disabled:opacity-60"
        >
          {locating ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Crosshair className="h-3.5 w-3.5" />
          )}
          <span className="hidden sm:inline">My GPS</span>
        </button>
      </div>

      {/* Live Route Preview Pill when a pin + GPS are active */}
      {routeInfo && selectedSpace && (
        <div className="absolute bottom-3 left-3 right-14 sm:right-auto z-[400] inline-flex items-center gap-2 rounded-xl bg-white/95 px-3 py-2 shadow-float border border-slate-200 backdrop-blur-md">
          <Navigation className="h-4 w-4 text-sthavya-blue shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-sthavya-ink truncate">
              {routeInfo.distanceLabel} • ~{routeInfo.etaMin} min drive
            </p>
            <p className="text-[10px] font-medium text-slate-500 truncate">
              to {selectedSpace.title}
            </p>
          </div>
        </div>
      )}

      {/* Map Color Legend Pill (desktop) */}
      <div className="hidden sm:flex absolute bottom-3 right-3 z-[400] items-center gap-2.5 rounded-xl bg-white/95 px-3 py-1.5 text-[10px] font-bold text-slate-700 shadow-float border border-slate-200/90 backdrop-blur-md">
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
          Open
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
          1 Left
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-500" />
          Full
        </span>
        <span className="inline-flex items-center gap-1 text-violet-700">
          ⚡ Surge
        </span>
      </div>
    </div>
  );
}
