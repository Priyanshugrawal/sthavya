'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  ArrowRight,
  Box,
  Camera,
  MapPin,
  Navigation,
  QrCode,
  ShieldCheck,
  Sparkles,
  Star,
  TicketCheck,
  Umbrella,
} from 'lucide-react';
import { useSthavya } from '@/lib/store';
import {
  Booking,
  ParkingBay,
  ParkingSpace,
  VehicleType,
} from '@/types/sthavya';
import { RoleSwitcherBar } from '@/components/layout/RoleSwitcherBar';
import { DesktopSidebar } from '@/components/layout/DesktopSidebar';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { Footer } from '@/components/layout/Footer';
import { ToastContainer } from '@/components/common/ToastContainer';
import { SplashLoader } from '@/components/common/SplashLoader';
import { DriverFilters, FilterBar } from '@/components/driver/FilterBar';
import { SpaceDetailSheet } from '@/components/driver/SpaceDetailSheet';
import { BookingModal } from '@/components/driver/BookingModal';
import { SimulatedUpiModal, UpiApp } from '@/components/driver/SimulatedUpiModal';
import { ActiveSessionCard } from '@/components/driver/ActiveSessionCard';
import { DigitalInvoiceModal } from '@/components/driver/DigitalInvoiceModal';
import { VehicleManager } from '@/components/driver/VehicleManager';
import { HostDashboard } from '@/components/host/HostDashboard';
import { HostOnboardingWizard } from '@/components/host/HostOnboardingWizard';
import { HostEarningsWallet } from '@/components/host/HostEarningsWallet';
import { PrintableGateQR } from '@/components/host/PrintableGateQR';
import { AdminKPIHeader } from '@/components/admin/AdminKPIHeader';
import { KYCApprovalQueue } from '@/components/admin/KYCApprovalQueue';
import { PlatformConfigPanel } from '@/components/admin/PlatformConfigPanel';
import { FinancialLedger } from '@/components/admin/FinancialLedger';
import { calculateDynamicPrice } from '@/lib/pricingEngine';
import { checkSlotAvailability } from '@/lib/slotLockEngine';
import { formatDistance, haversineDistanceKm } from '@/lib/geoUtils';
import { FALLBACK_SPACE_SVG } from '@/lib/seedData';
import { ThreeSkeleton } from '@/components/three/ThreeCanvasGuard';

const LiveParkingMap = dynamic(
  () => import('@/components/driver/LiveParkingMap'),
  {
    ssr: false,
    loading: () => (
      <div className="h-full min-h-[380px] rounded-2xl border border-slate-200 bg-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 rounded-full border-2 border-slate-200 border-t-sthavya-blue animate-spin" />
          <p className="mt-2 text-xs font-bold text-slate-500">
            Loading live map…
          </p>
        </div>
      </div>
    ),
  }
);

const HeroIsometricScene = dynamic(
  () => import('@/components/three/HeroIsometricScene'),
  {
    ssr: false,
    loading: () => (
      <ThreeSkeleton className="h-[320px] sm:h-[390px] lg:h-[440px]" />
    ),
  }
);

interface PendingCheckout {
  spaceId: string;
  spaceTitle: string;
  vehiclePlate: string;
  vehicleType: VehicleType;
  driverName: string;
  bayId?: string;
  bayLabel?: string;
  bookingMode: 'instant' | 'advance';
  startTimeIso: string;
  durationHours: number;
  baseTotal: number;
}

export default function SthavyaAppPage() {
  const {
    role,
    setRole,
    activeNavTab,
    setActiveNavTab,
    spaces,
    bookings,
    config,
    userLocation,
    createBooking,
  } = useSthavya();

  const [filters, setFilters] = useState<DriverFilters>({
    query: '',
    vehicleType: 'all',
    cctvOnly: false,
    coveredOnly: false,
    maxPrice: null,
    availableNowOnly: false,
  });

  const [selectedSpaceId, setSelectedSpaceId] = useState<string | null>(null);
  const [detailMediaTab, setDetailMediaTab] = useState<'photo' | '3d'>('photo');
  const [bookingDraft, setBookingDraft] = useState<{
    space: ParkingSpace;
    vehicleType: VehicleType;
    selectedBay: ParkingBay | null;
  } | null>(null);
  const [pendingCheckout, setPendingCheckout] = useState<PendingCheckout | null>(
    null
  );
  const [invoiceBooking, setInvoiceBooking] = useState<Booking | null>(null);
  const [quickQrSpace, setQuickQrSpace] = useState<ParkingSpace | null>(null);

  // Register PWA Service Worker
  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  const vehiclePricingType: VehicleType =
    filters.vehicleType === 'bike' ? 'bike' : 'car';

  const approvedSpaces = useMemo(
    () => spaces.filter((s) => s.approvalStatus === 'approved'),
    [spaces]
  );

  const filteredSpaces = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    const nowIso = new Date().toISOString();
    const plus1hIso = new Date(Date.now() + 3600000).toISOString();

    return approvedSpaces.filter((space) => {
      if (
        q &&
        !(
          space.title.toLowerCase().includes(q) ||
          space.locality.toLowerCase().includes(q) ||
          space.city.toLowerCase().includes(q) ||
          space.address.toLowerCase().includes(q)
        )
      ) {
        return false;
      }

      if (filters.cctvOnly && !space.amenities.includes('CCTV')) return false;
      if (filters.coveredOnly && !space.amenities.includes('Covered')) return false;

      if (filters.vehicleType === 'car' && space.carCapacity <= 0) return false;
      if (filters.vehicleType === 'bike' && space.bikeCapacity <= 0) return false;

      const baseRate =
        vehiclePricingType === 'bike' ? space.baseRateBike : space.baseRateCar;
      const quote = calculateDynamicPrice({
        city: space.city,
        vehicleType: vehiclePricingType,
        baseRate,
        spaces,
        bookings,
        config,
      });

      if (filters.maxPrice !== null && quote.dynamicHourlyRate > filters.maxPrice) {
        return false;
      }

      if (filters.availableNowOnly) {
        const avail = checkSlotAvailability({
          space,
          vehicleType: vehiclePricingType,
          requestedStartIso: nowIso,
          requestedEndIso: plus1hIso,
          bookings,
        });
        if (avail.isFull) return false;
      }

      return true;
    });
  }, [approvedSpaces, filters, vehiclePricingType, spaces, bookings, config]);

  const selectedSpace = useMemo(
    () => approvedSpaces.find((s) => s.id === selectedSpaceId) || null,
    [approvedSpaces, selectedSpaceId]
  );

  const driverBookings = useMemo(
    () => bookings.filter((b) => b.driverId === 'driver-demo'),
    [bookings]
  );

  const handleUpiComplete = (method: UpiApp) => {
    if (!pendingCheckout) return { ok: false };
    const result = createBooking({
      spaceId: pendingCheckout.spaceId,
      vehiclePlate: pendingCheckout.vehiclePlate,
      vehicleType: pendingCheckout.vehicleType,
      driverName: pendingCheckout.driverName,
      bayId: pendingCheckout.bayId,
      bookingMode: pendingCheckout.bookingMode,
      startTimeIso: pendingCheckout.startTimeIso,
      durationHours: pendingCheckout.durationHours,
      paymentMethod: method,
    });
    if (result.ok && result.booking) {
      return {
        ok: true,
        txnRef: result.booking.txnRef,
        otpCode: result.booking.otpCode,
      };
    }
    return { ok: false };
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <SplashLoader />

      <RoleSwitcherBar
        onShowLanding={() => setActiveNavTab('overview')}
      />

      <div className="flex-1 flex min-w-0">
        <DesktopSidebar />

        <main className="flex-1 min-w-0 pb-20 md:pb-8 flex flex-col">
          {/* ==================== DRIVER ROLE ==================== */}
          {role === 'driver' && activeNavTab === 'overview' && (
            <div className="mx-auto w-full max-w-[1380px] px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-10">
              {/* Hero Section with Interactive 3D Isometric Driveway */}
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-6 space-y-5">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-sthavya-blue-soft border border-indigo-200 px-3 py-1 text-xs font-extrabold text-sthavya-blue">
                    <Sparkles className="h-3.5 w-3.5" />
                    Launching in Bhilai, Durg &amp; Raipur
                  </div>
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-sthavya-ink leading-[1.08]">
                    Turn Unused Home Driveways Into{' '}
                    <span className="text-sthavya-blue">Instant Smart Parking.</span>
                  </h1>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                    Discover verified residential parking bays on a live GPS map, inspect slots in interactive 3D before booking, check in with encrypted QR/OTP passes, and automate 85/15 split payouts.
                  </p>

                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setActiveNavTab('map')}
                      className="inline-flex items-center gap-2 rounded-xl bg-sthavya-blue px-5 py-3 text-sm font-extrabold text-white shadow-float hover:bg-sthavya-blue-hover transition-all"
                    >
                      <MapPin className="h-4 w-4" />
                      Find Parking Near Me
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRole('host');
                        setActiveNavTab('host-onboard');
                      }}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-extrabold text-sthavya-ink hover:bg-slate-100 transition-colors"
                    >
                      List Your Space ({100 - config.commissionPercent}% Payout)
                    </button>
                  </div>

                  {/* Compact live stats */}
                  <div className="grid grid-cols-3 gap-3 pt-3 max-w-md">
                    <div className="rounded-2xl border border-slate-200 bg-white p-3">
                      <p className="text-lg font-extrabold text-sthavya-blue">
                        {approvedSpaces.length}+
                      </p>
                      <p className="text-[11px] font-semibold text-slate-500">
                        Verified Driveways
                      </p>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-3">
                      <p className="text-lg font-extrabold text-emerald-600">
                        {100 - config.commissionPercent}%
                      </p>
                      <p className="text-[11px] font-semibold text-slate-500">
                        Host Revenue Share
                      </p>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-3">
                      <p className="text-lg font-extrabold text-sthavya-ink">
                        {config.gracePeriodMinutes} min
                      </p>
                      <p className="text-[11px] font-semibold text-slate-500">
                        Free Grace Window
                      </p>
                    </div>
                  </div>
                </div>

                {/* Right: Module A Interactive Hero 3D Scene */}
                <div className="lg:col-span-6">
                  <Suspense
                    fallback={
                      <ThreeSkeleton className="h-[320px] sm:h-[390px] lg:h-[440px]" />
                    }
                  >
                    <HeroIsometricScene
                      onExploreMap={() => setActiveNavTab('map')}
                    />
                  </Suspense>
                </div>
              </section>
            </div>
          )}

          {role === 'driver' && activeNavTab === 'map' && (
            <div className="flex-1 flex flex-col px-3 sm:px-5 pt-3.5 pb-3 gap-3 min-h-[calc(100vh-112px)]">
              {/* Top Floating Search & Filters */}
              <FilterBar
                filters={filters}
                onChange={setFilters}
                totalMatching={filteredSpaces.length}
              />

              {/* Split-screen Discovery Layout: Desktop 35% Left / 65% Right Map */}
              <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-3.5 min-h-[540px]">
                {/* Right on Desktop (order-1 on mobile so map is primary!) */}
                <div className="lg:col-span-8 lg:order-2 h-[400px] sm:h-[460px] lg:h-[calc(100vh-195px)] lg:sticky lg:top-[145px]">
                  <LiveParkingMap
                    spaces={filteredSpaces}
                    selectedSpaceId={selectedSpaceId}
                    onSelectSpace={(space) => {
                      setSelectedSpaceId(space.id);
                      setDetailMediaTab('photo');
                    }}
                    vehicleFilter={vehiclePricingType}
                  />
                </div>

                {/* Left on Desktop: Spot Detail Drawer OR Scrollable Parking Cards */}
                <div className="lg:col-span-4 lg:order-1 lg:h-[calc(100vh-195px)] flex flex-col min-h-0">
                  {selectedSpace ? (
                    <SpaceDetailSheet
                      space={selectedSpace}
                      initialVehicleType={vehiclePricingType}
                      initialMediaTab={detailMediaTab}
                      onClose={() => setSelectedSpaceId(null)}
                      onProceedToBook={({ space, vehicleType, selectedBay }) =>
                        setBookingDraft({ space, vehicleType, selectedBay })
                      }
                    />
                  ) : (
                    <div className="flex-1 overflow-y-auto space-y-2.5 pr-0.5">
                      {/* Quick compact banner to jump to Hero 3D showcase */}
                      <button
                        type="button"
                        onClick={() => setActiveNavTab('overview')}
                        className="w-full flex items-center justify-between gap-2 rounded-2xl border border-indigo-200 bg-gradient-to-r from-sthavya-blue-soft to-white px-3.5 py-2.5 text-left hover:border-sthavya-blue transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sthavya-blue text-white">
                            <Box className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-sthavya-ink truncate">
                              Explore 3D Driveway Showcase
                            </p>
                            <p className="text-[10px] text-slate-500 truncate">
                              Tap any map pin to inspect bays in interactive 3D
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-sthavya-blue shrink-0" />
                      </button>

                      {/* Listing cards (no repeated logo on cards per anti-clutter rule!) */}
                      {filteredSpaces.map((space) => {
                        const baseRate =
                          vehiclePricingType === 'bike'
                            ? space.baseRateBike
                            : space.baseRateCar;
                        const quote = calculateDynamicPrice({
                          city: space.city,
                          vehicleType: vehiclePricingType,
                          baseRate,
                          spaces,
                          bookings,
                          config,
                        });
                        const avail = checkSlotAvailability({
                          space,
                          vehicleType: vehiclePricingType,
                          requestedStartIso: new Date().toISOString(),
                          requestedEndIso: new Date(Date.now() + 3600000).toISOString(),
                          bookings,
                        });
                        const distKm = userLocation
                          ? haversineDistanceKm(
                              userLocation.lat,
                              userLocation.lng,
                              space.lat,
                              space.lng
                            )
                          : null;

                        return (
                          <div
                            key={space.id}
                            onClick={() => {
                              setSelectedSpaceId(space.id);
                              setDetailMediaTab('photo');
                            }}
                            className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-3 shadow-sm hover:border-sthavya-blue hover:shadow-card transition-all"
                          >
                            <div className="flex gap-3">
                              <img
                                src={space.photoUrl}
                                alt={space.title}
                                onError={(e) => {
                                  (e.currentTarget as HTMLImageElement).src =
                                    FALLBACK_SPACE_SVG;
                                }}
                                className="h-20 w-24 rounded-xl object-cover shrink-0 bg-slate-100"
                              />
                              <div className="min-w-0 flex-1 flex flex-col justify-between">
                                <div>
                                  <div className="flex items-start justify-between gap-1.5">
                                    <h3 className="text-sm font-extrabold text-sthavya-ink leading-tight truncate">
                                      {space.title}
                                    </h3>
                                    <span
                                      className={`rounded-lg px-2 py-0.5 text-xs font-extrabold shrink-0 ${
                                        avail.isFull
                                          ? 'bg-slate-200 text-slate-600'
                                          : quote.isSurge
                                            ? 'bg-violet-100 text-violet-700'
                                            : 'bg-emerald-50 text-emerald-700'
                                      }`}
                                    >
                                      {avail.isFull
                                        ? 'FULL'
                                        : `₹${quote.dynamicHourlyRate}/hr`}
                                    </span>
                                  </div>
                                  <p className="mt-0.5 text-[11px] text-slate-500 flex items-center gap-1 truncate">
                                    <MapPin className="h-3 w-3 shrink-0 text-sthavya-blue" />
                                    {space.locality}, {space.city}
                                    {distKm !== null && (
                                      <span className="font-bold text-sthavya-blue inline-flex items-center gap-0.5 ml-1">
                                        • <Navigation className="h-2.5 w-2.5" />
                                        {formatDistance(distKm)}
                                      </span>
                                    )}
                                  </p>
                                </div>

                                <div className="flex items-center justify-between gap-1 pt-1.5">
                                  <div className="flex items-center gap-1 text-[10px] font-bold text-slate-600">
                                    <span className="inline-flex items-center gap-0.5 text-amber-600">
                                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                      {space.rating.toFixed(1)}
                                    </span>
                                    <span>•</span>
                                    <span>
                                      {avail.remainingSlots} open
                                    </span>
                                    {space.amenities.includes('CCTV') && (
                                      <Camera className="h-3 w-3 text-slate-400 ml-0.5" />
                                    )}
                                    {space.amenities.includes('Covered') && (
                                      <Umbrella className="h-3 w-3 text-slate-400" />
                                    )}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedSpaceId(space.id);
                                      setDetailMediaTab('3d');
                                    }}
                                    className="inline-flex items-center gap-1 rounded-lg bg-sthavya-blue-soft px-2 py-1 text-[10px] font-extrabold text-sthavya-blue hover:bg-sthavya-blue hover:text-white transition-colors"
                                  >
                                    <Box className="h-3 w-3" />
                                    3D View
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}

                      {filteredSpaces.length === 0 && (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                          <p className="text-sm font-bold text-slate-700">
                            No spaces match your filters
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            Try clearing filters or jumping to another city.
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {role === 'driver' && activeNavTab === 'bookings' && (
            <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 py-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-xl font-extrabold text-sthavya-ink">
                    My Parking Passes &amp; Live Sessions
                  </h2>
                  <p className="text-sm text-slate-500 mt-0.5">
                    Live QR + 4-digit OTP, ticking timer, and 1-tap overtime simulation for stage pitch demos.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveNavTab('map')}
                  className="rounded-xl bg-sthavya-blue px-4 py-2 text-xs font-extrabold text-white hover:bg-sthavya-blue-hover"
                >
                  Book Another Spot
                </button>
              </div>

              {driverBookings.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-3">
                  <TicketCheck className="mx-auto h-10 w-10 text-slate-300" />
                  <h3 className="text-base font-extrabold text-slate-700">
                    No personal bookings yet
                  </h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Select any green price-pill pin on the Live Map, pick a bay in 3D, and complete the simulated UPI checkout to generate your QR/OTP pass!
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveNavTab('map')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-sthavya-blue px-4 py-2.5 text-xs font-extrabold text-white"
                  >
                    Open Live Map
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {driverBookings.map((b) => (
                    <ActiveSessionCard
                      key={b.id}
                      booking={b}
                      onViewInvoice={(inv) => setInvoiceBooking(inv)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {role === 'driver' && activeNavTab === 'vehicles' && (
            <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 py-6">
              <VehicleManager />
            </div>
          )}

          {/* ==================== HOST ROLE ==================== */}
          {role === 'host' && (
            <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 py-6">
              {activeNavTab === 'host-onboard' ? (
                <HostOnboardingWizard
                  onComplete={() => setActiveNavTab('host-dashboard')}
                />
              ) : activeNavTab === 'host-wallet' ? (
                <HostEarningsWallet />
              ) : activeNavTab === 'host-qr' ? (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-xl font-extrabold text-sthavya-ink">
                      Printable Gate QR Signs
                    </h2>
                    <p className="text-sm text-slate-500 mt-0.5">
                      Generate A5-ready &ldquo;VERIFIED STHAVYA PARKING&rdquo; standee signage for any driveway.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {spaces.map((space) => (
                      <div
                        key={space.id}
                        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card flex flex-col gap-3"
                      >
                        <img
                          src={space.photoUrl}
                          alt={space.title}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src =
                              FALLBACK_SPACE_SVG;
                          }}
                          className="h-32 w-full rounded-xl object-cover"
                        />
                        <div>
                          <h3 className="text-sm font-extrabold text-sthavya-ink">
                            {space.title}
                          </h3>
                          <p className="text-xs text-slate-500">
                            {space.city} • {space.carCapacity} Cars | {space.bikeCapacity} Bikes
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setQuickQrSpace(space)}
                          className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-sthavya-blue py-2.5 text-xs font-extrabold text-white hover:bg-sthavya-blue-hover"
                        >
                          <QrCode className="h-4 w-4" />
                          Open Printable Gate Sign
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <HostDashboard
                  onOpenWizard={() => setActiveNavTab('host-onboard')}
                />
              )}
            </div>
          )}

          {/* ==================== ADMIN ROLE ==================== */}
          {role === 'admin' && (
            <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 py-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white mb-1.5">
                    <ShieldCheck className="h-3 w-3 text-emerald-400" />
                    Admin Verification Hub
                  </div>
                  <h2 className="text-xl font-extrabold text-sthavya-ink">
                    STHAVYA Command Center
                  </h2>
                </div>
              </div>

              {(activeNavTab === 'admin-overview' || !activeNavTab.startsWith('admin-')) && (
                <>
                  <AdminKPIHeader />
                  <KYCApprovalQueue />
                  <PlatformConfigPanel />
                  <FinancialLedger />
                </>
              )}
              {activeNavTab === 'admin-kyc' && <KYCApprovalQueue />}
              {activeNavTab === 'admin-config' && <PlatformConfigPanel />}
              {activeNavTab === 'admin-ledger' && <FinancialLedger />}
            </div>
          )}
        </main>
      </div>

      {/* Footer only outside dense map view on desktop */}
      {!(role === 'driver' && activeNavTab === 'map') && <Footer />}

      <MobileBottomNav />
      <ToastContainer />

      {/* Booking Modal */}
      {bookingDraft && (
        <BookingModal
          space={bookingDraft.space}
          initialVehicleType={bookingDraft.vehicleType}
          selectedBay={bookingDraft.selectedBay}
          onClose={() => setBookingDraft(null)}
          onConfirmAndPay={(details) => {
            setPendingCheckout({
              spaceId: details.spaceId,
              spaceTitle: bookingDraft.space.title,
              vehiclePlate: details.vehiclePlate,
              vehicleType: details.vehicleType,
              driverName: details.driverName,
              bayId: details.bayId,
              bayLabel: details.bayLabel,
              bookingMode: details.bookingMode,
              startTimeIso: details.startTimeIso,
              durationHours: details.durationHours,
              baseTotal: details.baseTotal,
            });
            setBookingDraft(null);
          }}
        />
      )}

      {/* Simulated UPI Checkout Modal */}
      {pendingCheckout && (
        <SimulatedUpiModal
          amount={pendingCheckout.baseTotal}
          spaceTitle={pendingCheckout.spaceTitle}
          vehiclePlate={pendingCheckout.vehiclePlate}
          durationHours={pendingCheckout.durationHours}
          onPaymentComplete={handleUpiComplete}
          onCancel={() => {
            setPendingCheckout(null);
          }}
          onDone={() => {
            setPendingCheckout(null);
            setSelectedSpaceId(null);
            setActiveNavTab('bookings');
          }}
        />
      )}

      {/* Digital Invoice Modal */}
      {invoiceBooking && (
        <DigitalInvoiceModal
          booking={invoiceBooking}
          onClose={() => setInvoiceBooking(null)}
        />
      )}

      {/* Quick Printable Gate QR */}
      {quickQrSpace && (
        <PrintableGateQR
          space={quickQrSpace}
          onClose={() => setQuickQrSpace(null)}
        />
      )}
    </div>
  );
}
