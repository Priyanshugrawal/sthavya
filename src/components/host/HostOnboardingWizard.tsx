'use client';

import React, { Suspense, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Camera,
  CheckCircle2,
  Crosshair,
  IndianRupee,
  Loader2,
  MapPin,
  Upload,
} from 'lucide-react';
import { AmenityType, CITY_PRESETS, CityName } from '@/types/sthavya';
import { useSthavya } from '@/lib/store';
import { compressImageFile, safeGetCurrentPosition } from '@/lib/geoUtils';
import { ThreeSkeleton } from '@/components/three/ThreeCanvasGuard';

const MiniGpsPinMap = dynamic(() => import('./MiniGpsPinMap'), {
  ssr: false,
  loading: () => (
    <div className="h-52 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-semibold text-slate-500">
      Loading GPS pin-drop map…
    </div>
  ),
});

const HostDrivewayConfigurator3D = dynamic(
  () => import('@/components/three/HostDrivewayConfigurator3D'),
  { ssr: false, loading: () => <ThreeSkeleton className="h-56" /> }
);

const ALL_AMENITIES: AmenityType[] = [
  'CCTV',
  'Covered',
  'Security Gate',
  'EV Socket',
  '24/7 Access',
];

export function HostOnboardingWizard({
  onComplete,
}: {
  onComplete: () => void;
}) {
  const { createSpace, config, pushToast } = useSthavya();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Step 1 — Location
  const [city, setCity] = useState<CityName>('Bhilai');
  const [locality, setLocality] = useState('Supela');
  const [address, setAddress] = useState('Plot 28, Nehru Nagar East, Bhilai');
  const [lat, setLat] = useState<number>(CITY_PRESETS.Bhilai.lat + 0.004);
  const [lng, setLng] = useState<number>(CITY_PRESETS.Bhilai.lng - 0.005);

  // Step 2 — Space Setup, 3D Configurator & Amenities
  const [title, setTitle] = useState('Nehru Nagar Shaded Driveway');
  const [lengthM, setLengthM] = useState<number>(10);
  const [widthM, setWidthM] = useState<number>(5);
  const [carCapacity, setCarCapacity] = useState<number>(2);
  const [bikeCapacity, setBikeCapacity] = useState<number>(4);
  const [amenities, setAmenities] = useState<AmenityType[]>([
    'CCTV',
    'Covered',
    'Security Gate',
  ]);
  const [gateQrEnabled, setGateQrEnabled] = useState(true);

  // Step 3 — Live Camera / Photo Capture
  const [photoUrl, setPhotoUrl] = useState<string>('/assets/spaces/space-1.jpg');
  const [photoUploadedName, setPhotoUploadedName] = useState<string>('');

  // Step 4 — Host Info & Pricing
  const [hostName, setHostName] = useState('Rajesh Verma');
  const [hostPhone, setHostPhone] = useState('+91 98261 44120');
  const [baseRateCar, setBaseRateCar] = useState<number>(30);
  const [baseRateBike, setBaseRateBike] = useState<number>(15);
  const [operatingHours, setOperatingHours] = useState('06:00 AM - 11:00 PM');

  // Recommended max capacity validation for geometry
  const totalArea = lengthM * widthM;
  const requiredArea = carCapacity * 14 + bikeCapacity * 2.5;
  const isOvercrowded = requiredArea > totalArea * 0.92;
  const recommendedCars = Math.max(0, Math.floor((totalArea * 0.72) / 14));
  const recommendedBikes = Math.max(0, Math.floor((totalArea - recommendedCars * 14) / 3.2));

  const projectedMonthlyEarnings = useMemo(() => {
    const dailyGross = carCapacity * baseRateCar * 4 + bikeCapacity * baseRateBike * 4;
    const monthlyGross = dailyGross * 26;
    return Math.round(monthlyGross * ((100 - config.commissionPercent) / 100));
  }, [carCapacity, bikeCapacity, baseRateCar, baseRateBike, config.commissionPercent]);

  const handleUseLiveGps = async () => {
    setGpsLoading(true);
    try {
      const pos = await safeGetCurrentPosition();
      setLat(Number(pos.coords.latitude.toFixed(5)));
      setLng(Number(pos.coords.longitude.toFixed(5)));
      pushToast({
        title: 'Live GPS captured!',
        description: `Pinned at ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`,
        variant: 'success',
      });
    } catch {
      const preset = CITY_PRESETS[city];
      const jitterLat = Number((preset.lat + (Math.random() - 0.5) * 0.012).toFixed(5));
      const jitterLng = Number((preset.lng + (Math.random() - 0.5) * 0.012).toFixed(5));
      setLat(jitterLat);
      setLng(jitterLng);
      pushToast({
        title: 'GPS Anchor Set',
        description: `Browser GPS unavailable — placed pin in ${city}. Drag pin to refine.`,
        variant: 'info',
      });
    } finally {
      setGpsLoading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoBusy(true);
    try {
      const compressed = await compressImageFile(file, 960, 0.72);
      setPhotoUrl(compressed);
      setPhotoUploadedName(file.name);
      pushToast({
        title: 'Driveway photo captured',
        description: 'Compressed & ready for instant KYC review.',
        variant: 'success',
      });
    } catch {
      pushToast({
        title: 'Could not process photo',
        description: 'Please choose a valid JPEG/PNG image.',
        variant: 'error',
      });
    } finally {
      setPhotoBusy(false);
    }
  };

  const toggleAmenity = (am: AmenityType) => {
    setAmenities((prev) =>
      prev.includes(am) ? prev.filter((item) => item !== am) : [...prev, am]
    );
  };

  const handleSubmit = () => {
    createSpace({
      hostName,
      hostPhone,
      title,
      address,
      locality,
      city,
      lat,
      lng,
      photoUrl,
      dimensions: `${lengthM}m x ${widthM}m`,
      lengthM,
      widthM,
      carCapacity,
      bikeCapacity,
      baseRateCar,
      baseRateBike,
      amenities,
      operatingHours,
    });
    onComplete();
  };

  const stepLabels = [
    { n: 1, label: 'GPS Location' },
    { n: 2, label: '3D Setup' },
    { n: 3, label: 'Live Photo' },
    { n: 4, label: 'Pricing' },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-extrabold text-sthavya-ink">
          List Your Residential Parking Space
        </h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Earn {100 - config.commissionPercent}% payout directly from unused driveways, porches, and compounds.
        </p>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-4 gap-2">
        {stepLabels.map((s) => {
          const active = step === s.n;
          const done = step > s.n;
          return (
            <button
              key={s.n}
              type="button"
              onClick={() => setStep(s.n as 1 | 2 | 3 | 4)}
              className={`rounded-xl border px-2 py-2.5 text-center transition-all ${
                active
                  ? 'border-sthavya-blue bg-sthavya-blue text-white shadow-sm'
                  : done
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-slate-200 bg-white text-slate-500'
              }`}
            >
              <span className="text-[10px] font-extrabold uppercase tracking-wider block">
                Step {s.n}
              </span>
              <span className="text-xs font-bold block mt-0.5 truncate">{s.label}</span>
            </button>
          );
        })}
      </div>

      {/* Step Card */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card space-y-5">
        {step === 1 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-extrabold text-sthavya-ink">
                  1. Pin Exact Driveway Location
                </h3>
                <p className="text-xs text-slate-500">
                  Tap &ldquo;Use My Live GPS&rdquo; or drag the map pin onto your gate entrance.
                </p>
              </div>
              <button
                type="button"
                onClick={handleUseLiveGps}
                disabled={gpsLoading}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sthavya-blue px-3.5 py-2 text-xs font-extrabold text-white hover:bg-sthavya-blue-hover transition-colors disabled:opacity-60"
              >
                {gpsLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Crosshair className="h-3.5 w-3.5" />
                )}
                Use My Live GPS
              </button>
            </div>

            <MiniGpsPinMap
              lat={lat}
              lng={lng}
              onChange={(nextLat, nextLng) => {
                setLat(nextLat);
                setLng(nextLng);
              }}
            />

            <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-sthavya-blue" />
              Coordinates: <strong className="text-sthavya-ink">{lat.toFixed(5)}, {lng.toFixed(5)}</strong>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  City
                </label>
                <select
                  value={city}
                  onChange={(e) => {
                    const c = e.target.value as CityName;
                    setCity(c);
                    setLat(CITY_PRESETS[c].lat + 0.0025);
                    setLng(CITY_PRESETS[c].lng - 0.0025);
                  }}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-bold bg-white focus:border-sthavya-blue focus:outline-none"
                >
                  {(Object.keys(CITY_PRESETS) as CityName[]).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Locality / Sector
                </label>
                <input
                  type="text"
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold focus:border-sthavya-blue focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Full Street Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium focus:border-sthavya-blue focus:outline-none"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-extrabold text-sthavya-ink">
                2. Space Setup &amp; Live 3D Driveway Configurator
              </h3>
              <p className="text-xs text-slate-500">
                Adjust dimensions, capacity, and amenities — your 3D twin updates live.
              </p>
            </div>

            {/* Live 3D Preview */}
            <Suspense fallback={<ThreeSkeleton className="h-56" />}>
              <HostDrivewayConfigurator3D
                lengthM={lengthM}
                widthM={widthM}
                carCapacity={carCapacity}
                bikeCapacity={bikeCapacity}
                hasCovered={amenities.includes('Covered')}
                hasCctv={amenities.includes('CCTV')}
                hasGateQr={gateQrEnabled}
                isOvercrowded={isOvercrowded}
              />
            </Suspense>

            {isOvercrowded && (
              <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 font-semibold">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
                <span>
                  Recommended max for {lengthM}m × {widthM}m: {recommendedCars} Cars + {recommendedBikes} Bikes.
                </span>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Listing Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-bold focus:border-sthavya-blue focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Length: {lengthM}m
                </label>
                <input
                  type="range"
                  min={6}
                  max={18}
                  step={0.5}
                  value={lengthM}
                  onChange={(e) => setLengthM(Number(e.target.value))}
                  className="w-full accent-sthavya-blue"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Width: {widthM}m
                </label>
                <input
                  type="range"
                  min={3.5}
                  max={10}
                  step={0.5}
                  value={widthM}
                  onChange={(e) => setWidthM(Number(e.target.value))}
                  className="w-full accent-sthavya-blue"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Cars: {carCapacity}
                </label>
                <input
                  type="range"
                  min={0}
                  max={6}
                  step={1}
                  value={carCapacity}
                  onChange={(e) => setCarCapacity(Number(e.target.value))}
                  className="w-full accent-sthavya-blue"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Bikes: {bikeCapacity}
                </label>
                <input
                  type="range"
                  min={0}
                  max={10}
                  step={1}
                  value={bikeCapacity}
                  onChange={(e) => setBikeCapacity(Number(e.target.value))}
                  className="w-full accent-sthavya-blue"
                />
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold text-slate-600 mb-2">
                Amenities &amp; Security Features
              </p>
              <div className="flex flex-wrap gap-2">
                {ALL_AMENITIES.map((am) => {
                  const active = amenities.includes(am);
                  return (
                    <button
                      key={am}
                      type="button"
                      onClick={() => toggleAmenity(am)}
                      className={`rounded-full border px-3 py-1.5 text-xs font-bold transition-all ${
                        active
                          ? 'border-sthavya-blue bg-sthavya-blue text-white'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {am}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setGateQrEnabled((p) => !p)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-bold transition-all ${
                    gateQrEnabled
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  Gate QR Standee
                </button>
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-extrabold text-sthavya-ink">
                3. Capture or Upload Live Driveway Photo
              </h3>
              <p className="text-xs text-slate-500">
                Real camera capture works on mobile PWA — compressed locally as Base64 for Admin KYC review.
              </p>
            </div>

            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50">
              <img
                src={photoUrl}
                alt="Driveway preview"
                className="h-full w-full object-cover"
              />
              {photoBusy && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/80">
                  <Loader2 className="h-8 w-8 animate-spin text-sthavya-blue" />
                </div>
              )}
              <div className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-slate-700 shadow-sm">
                {photoUploadedName
                  ? `Uploaded: ${photoUploadedName}`
                  : 'Default preview (upload yours below)'}
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl bg-sthavya-blue px-4 py-2.5 text-xs font-extrabold text-white hover:bg-sthavya-blue-hover transition-colors"
              >
                <Camera className="h-4 w-4" />
                Take Live Camera Photo
              </button>
              <button
                type="button"
                onClick={() => {
                  const input = document.createElement('input');
                  input.type = 'file';
                  input.accept = 'image/*';
                  input.onchange = async () => {
                    const file = input.files?.[0];
                    if (!file) return;
                    setPhotoBusy(true);
                    try {
                      const compressed = await compressImageFile(file);
                      setPhotoUrl(compressed);
                      setPhotoUploadedName(file.name);
                      pushToast({
                        title: 'Photo uploaded!',
                        description: file.name,
                        variant: 'success',
                      });
                    } finally {
                      setPhotoBusy(false);
                    }
                  };
                  input.click();
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <Upload className="h-4 w-4" />
                Choose from Gallery
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-extrabold text-sthavya-ink">
                4. Pricing &amp; Submit for KYC Approval
              </h3>
              <p className="text-xs text-slate-500">
                Set your base hourly rates. Dynamic demand pricing adjusts automatically by city occupancy.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Homeowner Name
                </label>
                <input
                  type="text"
                  value={hostName}
                  onChange={(e) => setHostName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold focus:border-sthavya-blue focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={hostPhone}
                  onChange={(e) => setHostPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold focus:border-sthavya-blue focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Car Base Rate (₹ / hr)
                </label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="number"
                    min={10}
                    max={200}
                    value={baseRateCar}
                    onChange={(e) => setBaseRateCar(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 pl-8 pr-3 py-2.5 text-sm font-extrabold focus:border-sthavya-blue focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Bike Base Rate (₹ / hr)
                </label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="number"
                    min={5}
                    max={100}
                    value={baseRateBike}
                    onChange={(e) => setBaseRateBike(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 pl-8 pr-3 py-2.5 text-sm font-extrabold focus:border-sthavya-blue focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Operating Hours
              </label>
              <input
                type="text"
                value={operatingHours}
                onChange={(e) => setOperatingHours(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold focus:border-sthavya-blue focus:outline-none"
              />
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                  Estimated Net Monthly Host Earnings
                </p>
                <p className="text-xs text-emerald-800/80 mt-0.5">
                  At ~4 hrs/bay/day after {config.commissionPercent}% STHAVYA fee
                </p>
              </div>
              <p className="text-2xl font-extrabold text-emerald-700 shrink-0">
                ₹{projectedMonthlyEarnings.toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        )}

        {/* Navigation Footer */}
        <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(4, s + 1) as 1 | 2 | 3 | 4)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sthavya-blue px-5 py-2.5 text-xs font-extrabold text-white hover:bg-sthavya-blue-hover transition-colors"
            >
              Next Step
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-emerald-700 transition-colors"
            >
              <CheckCircle2 className="h-4 w-4" />
              {config.autoApproveDemoMode
                ? 'Publish Live Instantly'
                : 'Submit for KYC Approval'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
