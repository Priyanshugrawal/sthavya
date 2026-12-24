'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ApprovalStatus,
  Booking,
  CITY_PRESETS,
  CityName,
  ParkingSpace,
  PlatformConfig,
  ToastMessage,
  UserRole,
  Vehicle,
  VehicleType,
} from '@/types/sthavya';
import {
  DEFAULT_PLATFORM_CONFIG,
  SEED_BOOKINGS,
  SEED_SPACES,
  SEED_VEHICLES,
} from './seedData';
import { calculateDynamicPrice } from './pricingEngine';
import { calculateOvertime } from './overtimeEngine';
import { calculateSplitPayout } from './splitPayoutEngine';
import { buildSpaceBays, checkSlotAvailability } from './slotLockEngine';
import { generateOtpCode, generateTxnRef } from './geoUtils';

const STORAGE_KEY = 'sthavya_state_v1';
const CHANNEL_NAME = 'sthavya_realtime_sync_v1';

interface PersistedState {
  spaces: ParkingSpace[];
  bookings: Booking[];
  vehicles: Vehicle[];
  config: PlatformConfig;
  selectedCity: CityName;
  activeHostId: string;
  updatedAt: number;
}

export interface CreateBookingInput {
  spaceId: string;
  vehiclePlate: string;
  vehicleType: VehicleType;
  driverName?: string;
  bayId?: string;
  bookingMode: 'instant' | 'advance';
  startTimeIso: string;
  durationHours: number;
  paymentMethod: 'GPay' | 'PhonePe' | 'Paytm' | 'UPI ID';
}

export interface CreateSpaceInput {
  hostName: string;
  hostPhone: string;
  title: string;
  address: string;
  locality: string;
  city: CityName;
  lat: number;
  lng: number;
  photoUrl: string;
  dimensions: string;
  lengthM: number;
  widthM: number;
  carCapacity: number;
  bikeCapacity: number;
  baseRateCar: number;
  baseRateBike: number;
  amenities: ParkingSpace['amenities'];
  operatingHours: string;
}

interface SthavyaContextValue {
  hydrated: boolean;
  role: UserRole;
  setRole: (role: UserRole) => void;
  selectedCity: CityName;
  setSelectedCity: (city: CityName) => void;
  activeNavTab: string;
  setActiveNavTab: (tab: string) => void;
  spaces: ParkingSpace[];
  bookings: Booking[];
  vehicles: Vehicle[];
  config: PlatformConfig;
  activeHostId: string;
  setActiveHostId: (id: string) => void;
  userLocation: { lat: number; lng: number } | null;
  setUserLocation: (coords: { lat: number; lng: number } | null) => void;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  // Driver actions
  addVehicle: (vehicle: Omit<Vehicle, 'id' | 'driverId'>) => Vehicle;
  removeVehicle: (vehicleId: string) => void;
  createBooking: (input: CreateBookingInput) => { ok: boolean; booking?: Booking; error?: string };
  extendBooking: (bookingId: string, extraMinutes: number) => void;
  simulateOvertime: (bookingId: string, minutesPastEnd?: number) => void;
  completeCheckout: (bookingId: string) => Booking | null;
  cancelBooking: (bookingId: string) => void;
  // Host actions
  createSpace: (input: CreateSpaceInput) => ParkingSpace;
  toggleSpaceOpen: (spaceId: string) => void;
  verifyOtpCheckInOut: (spaceId: string, otpCode: string) => { ok: boolean; message: string; action?: 'checked-in' | 'checked-out' };
  // Admin actions
  updateSpaceApproval: (spaceId: string, status: ApprovalStatus) => void;
  updateConfig: (partial: Partial<PlatformConfig>) => void;
  // Utility
  resetDemoData: () => void;
}

const SthavyaContext = createContext<SthavyaContextValue | null>(null);

function loadInitialState(): PersistedState {
  if (typeof window === 'undefined') {
    return {
      spaces: SEED_SPACES,
      bookings: SEED_BOOKINGS,
      vehicles: SEED_VEHICLES,
      config: DEFAULT_PLATFORM_CONFIG,
      selectedCity: 'Bhilai',
      activeHostId: 'host-01',
      updatedAt: 0,
    };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        spaces: SEED_SPACES,
        bookings: SEED_BOOKINGS,
        vehicles: SEED_VEHICLES,
        config: DEFAULT_PLATFORM_CONFIG,
        selectedCity: 'Bhilai',
        activeHostId: 'host-01',
        updatedAt: Date.now(),
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      spaces: Array.isArray(parsed.spaces) && parsed.spaces.length > 0 ? parsed.spaces : SEED_SPACES,
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : SEED_BOOKINGS,
      vehicles: Array.isArray(parsed.vehicles) ? parsed.vehicles : SEED_VEHICLES,
      config: { ...DEFAULT_PLATFORM_CONFIG, ...(parsed.config || {}) },
      selectedCity: parsed.selectedCity && CITY_PRESETS[parsed.selectedCity] ? parsed.selectedCity : 'Bhilai',
      activeHostId: parsed.activeHostId || 'host-01',
      updatedAt: parsed.updatedAt || Date.now(),
    };
  } catch {
    return {
      spaces: SEED_SPACES,
      bookings: SEED_BOOKINGS,
      vehicles: SEED_VEHICLES,
      config: DEFAULT_PLATFORM_CONFIG,
      selectedCity: 'Bhilai',
      activeHostId: 'host-01',
      updatedAt: Date.now(),
    };
  }
}

export function SthavyaProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [role, setRoleState] = useState<UserRole>('driver');
  const [activeNavTab, setActiveNavTab] = useState<string>('map');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [state, setState] = useState<PersistedState>(() => ({
    spaces: SEED_SPACES,
    bookings: SEED_BOOKINGS,
    vehicles: SEED_VEHICLES,
    config: DEFAULT_PLATFORM_CONFIG,
    selectedCity: 'Bhilai',
    activeHostId: 'host-01',
    updatedAt: 0,
  }));

  const channelRef = useRef<BroadcastChannel | null>(null);
  const ignoreNextBroadcastRef = useRef(false);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  // Hydrate from localStorage + BroadcastChannel multi-tab sync
  useEffect(() => {
    const initial = loadInitialState();
    setState(initial);
    setHydrated(true);

    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const incoming = JSON.parse(e.newValue) as PersistedState;
          ignoreNextBroadcastRef.current = true;
          setState(incoming);
        } catch {
          // ignore malformed payloads
        }
      }
    };

    window.addEventListener('storage', handleStorage);

    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current = ch;
      ch.onmessage = (event) => {
        if (event.data?.type === 'SYNC_STATE' && event.data?.payload) {
          ignoreNextBroadcastRef.current = true;
          setState(event.data.payload as PersistedState);
        }
      };
    }

    return () => {
      window.removeEventListener('storage', handleStorage);
      channelRef.current?.close();
    };
  }, []);

  // Persist helper (atomic write to localStorage + BroadcastChannel push)
  const commitState = useCallback(
    (updater: (prev: PersistedState) => PersistedState) => {
      setState((prev) => {
        const next = { ...updater(prev), updatedAt: Date.now() };
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch (err) {
          // If localStorage quota hits because of large photos, still keep in-memory state alive
          console.warn('STHAVYA storage warning:', err);
        }
        if (!ignoreNextBroadcastRef.current) {
          try {
            channelRef.current?.postMessage({ type: 'SYNC_STATE', payload: next });
          } catch {
            // ignore
          }
        }
        ignoreNextBroadcastRef.current = false;
        return next;
      });
    },
    []
  );

  // Periodically check live active bookings for natural overtime transitions (every 15s)
  useEffect(() => {
    if (!hydrated) return;
    const timer = window.setInterval(() => {
      setState((prev) => {
        let changed = false;
        const nowMs = Date.now();
        const bookings = prev.bookings.map((b) => {
          if (b.status !== 'active' && b.status !== 'overtime') return b;
          const ot = calculateOvertime({
            endTimeIso: b.endTime,
            nowMs,
            appliedDynamicRate: b.appliedDynamicRate,
            gracePeriodMinutes: prev.config.gracePeriodMinutes,
            overtimeSurgeFactor: prev.config.overtimeSurgeFactor,
          });
          if (ot.extraMinutes > 0) {
            const newStatus = ot.inGracePeriod ? 'active' : 'overtime';
            const newGrandTotal = b.baseTotal + ot.overtimeFee;
            const split = calculateSplitPayout(newGrandTotal, b.commissionPercentApplied);
            if (
              b.status !== newStatus ||
              b.overtimeMinutes !== ot.extraMinutes ||
              b.overtimeFee !== ot.overtimeFee
            ) {
              changed = true;
              return {
                ...b,
                status: newStatus as Booking['status'],
                overtimeMinutes: ot.extraMinutes,
                overtimeFee: ot.overtimeFee,
                grandTotal: newGrandTotal,
                hostShare: split.hostShare,
                platformCommission: split.platformCommission,
              };
            }
          }
          return b;
        });
        if (!changed) return prev;
        return { ...prev, bookings, updatedAt: Date.now() };
      });
    }, 15000);
    return () => window.clearInterval(timer);
  }, [hydrated]);

  const setRole = useCallback((nextRole: UserRole) => {
    setRoleState(nextRole);
    if (nextRole === 'driver') setActiveNavTab('map');
    if (nextRole === 'host') setActiveNavTab('host-dashboard');
    if (nextRole === 'admin') setActiveNavTab('admin-overview');
  }, []);

  const setSelectedCity = useCallback(
    (city: CityName) => {
      commitState((prev) => ({ ...prev, selectedCity: city }));
    },
    [commitState]
  );

  const setActiveHostId = useCallback(
    (hostId: string) => {
      commitState((prev) => ({ ...prev, activeHostId: hostId }));
    },
    [commitState]
  );

  const addVehicle = useCallback(
    (vehicle: Omit<Vehicle, 'id' | 'driverId'>): Vehicle => {
      const normalizedPlate = vehicle.plateNumber.trim().toUpperCase();
      const newVehicle: Vehicle = {
        id: `veh-${Date.now()}`,
        driverId: 'driver-demo',
        plateNumber: normalizedPlate,
        type: vehicle.type,
        model: vehicle.model.trim() || (vehicle.type === 'car' ? 'Hatchback / Sedan' : 'Scooter / Bike'),
      };
      commitState((prev) => ({
        ...prev,
        vehicles: [newVehicle, ...prev.vehicles],
      }));
      pushToast({
        title: 'Vehicle saved',
        description: `${newVehicle.plateNumber} added to your garage.`,
        variant: 'success',
      });
      return newVehicle;
    },
    [commitState, pushToast]
  );

  const removeVehicle = useCallback(
    (vehicleId: string) => {
      commitState((prev) => ({
        ...prev,
        vehicles: prev.vehicles.filter((v) => v.id !== vehicleId),
      }));
    },
    [commitState]
  );

  const createBooking = useCallback(
    (input: CreateBookingInput): { ok: boolean; booking?: Booking; error?: string } => {
      const space = state.spaces.find((s) => s.id === input.spaceId);
      if (!space) {
        return { ok: false, error: 'Selected parking space not found.' };
      }

      const startMs = new Date(input.startTimeIso).getTime();
      const endMs = startMs + input.durationHours * 60 * 60 * 1000;
      const endIso = new Date(endMs).toISOString();

      const availability = checkSlotAvailability({
        space,
        vehicleType: input.vehicleType,
        requestedStartIso: input.startTimeIso,
        requestedEndIso: endIso,
        bookings: state.bookings,
      });

      if (availability.isFull) {
        pushToast({
          title: 'Slot full',
          description: availability.message,
          variant: 'error',
        });
        return { ok: false, error: availability.message };
      }

      const baseRate = input.vehicleType === 'car' ? space.baseRateCar : space.baseRateBike;
      const quote = calculateDynamicPrice({
        city: space.city,
        vehicleType: input.vehicleType,
        baseRate,
        spaces: state.spaces,
        bookings: state.bookings,
        config: state.config,
      });

      const baseTotal = Math.round(quote.dynamicHourlyRate * input.durationHours);
      const split = calculateSplitPayout(baseTotal, state.config.commissionPercent);

      // Assign chosen bay (if available) or auto-assign first available matching bay
      const bays = buildSpaceBays(space, state.bookings);
      let chosenBay = input.bayId
        ? bays.find((b) => b.id === input.bayId && b.type === input.vehicleType && b.status === 'available')
        : undefined;
      if (!chosenBay) {
        chosenBay = bays.find((b) => b.type === input.vehicleType && b.status === 'available');
      }

      const id = `BK-STHV-${Math.floor(2000 + Math.random() * 7999)}`;
      const txnRef = generateTxnRef();
      const otpCode = generateOtpCode();
      const normalizedPlate = input.vehiclePlate.trim().toUpperCase();

      const booking: Booking = {
        id,
        spaceId: space.id,
        spaceTitle: space.title,
        city: space.city,
        driverId: 'driver-demo',
        driverName: input.driverName?.trim() || 'Aarav Sharma',
        vehiclePlate: normalizedPlate,
        vehicleType: input.vehicleType,
        bayId: chosenBay?.id,
        bayLabel: chosenBay?.label,
        bookingMode: input.bookingMode,
        startTime: input.startTimeIso,
        endTime: endIso,
        durationHours: input.durationHours,
        baseHourlyRate: baseRate,
        appliedDynamicRate: quote.dynamicHourlyRate,
        demandLabel: quote.demandLabel,
        baseTotal,
        overtimeMinutes: 0,
        overtimeFee: 0,
        grandTotal: baseTotal,
        hostShare: split.hostShare,
        platformCommission: split.platformCommission,
        commissionPercentApplied: state.config.commissionPercent,
        qrToken: `STHAVYA|${id}|${normalizedPlate.replace(/\s+/g, '')}|${space.id}|${chosenBay?.label || 'AUTO'}`,
        otpCode,
        status: input.bookingMode === 'instant' ? 'active' : 'reserved',
        txnRef,
        paymentMethod: input.paymentMethod,
        checkedInAt: input.bookingMode === 'instant' ? new Date().toISOString() : undefined,
        createdAt: new Date().toISOString(),
      };

      commitState((prev) => ({
        ...prev,
        bookings: [booking, ...prev.bookings],
      }));

      pushToast({
        title: 'Booking confirmed!',
        description: `${space.title}${chosenBay ? ` • Bay ${chosenBay.label}` : ''} • OTP ${otpCode}`,
        variant: 'success',
      });

      return { ok: true, booking };
    },
    [state.bookings, state.config, state.spaces, commitState, pushToast]
  );

  const extendBooking = useCallback(
    (bookingId: string, extraMinutes: number) => {
      commitState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) => {
          if (b.id !== bookingId || b.status === 'completed' || b.status === 'cancelled') {
            return b;
          }
          const extraHours = extraMinutes / 60;
          const addedCost = Math.round(b.appliedDynamicRate * extraHours);
          const baseMs = Math.max(Date.now(), new Date(b.endTime).getTime());
          const newEndIso = new Date(baseMs + extraMinutes * 60000).toISOString();
          const newBaseTotal = b.baseTotal + addedCost;
          const newGrandTotal = newBaseTotal;
          const split = calculateSplitPayout(newGrandTotal, b.commissionPercentApplied);
          return {
            ...b,
            endTime: newEndIso,
            durationHours: Number((b.durationHours + extraHours).toFixed(2)),
            baseTotal: newBaseTotal,
            overtimeMinutes: 0,
            overtimeFee: 0,
            grandTotal: newGrandTotal,
            hostShare: split.hostShare,
            platformCommission: split.platformCommission,
            status: 'active',
          };
        }),
      }));
      pushToast({
        title: `Extended by +${extraMinutes >= 60 ? `${extraMinutes / 60} hr` : `${extraMinutes} min`}`,
        description: 'End time, QR pass, and split ledger updated live.',
        variant: 'info',
      });
    },
    [commitState, pushToast]
  );

  const simulateOvertime = useCallback(
    (bookingId: string, minutesPastEnd = 25) => {
      commitState((prev) => {
        const nowMs = Date.now();
        const pastEndIso = new Date(nowMs - minutesPastEnd * 60000).toISOString();
        return {
          ...prev,
          bookings: prev.bookings.map((b) => {
            if (b.id !== bookingId || b.status === 'completed' || b.status === 'cancelled') {
              return b;
            }
            const ot = calculateOvertime({
              endTimeIso: pastEndIso,
              nowMs,
              appliedDynamicRate: b.appliedDynamicRate,
              gracePeriodMinutes: prev.config.gracePeriodMinutes,
              overtimeSurgeFactor: prev.config.overtimeSurgeFactor,
            });
            const newGrandTotal = b.baseTotal + ot.overtimeFee;
            const split = calculateSplitPayout(newGrandTotal, b.commissionPercentApplied);
            return {
              ...b,
              endTime: pastEndIso,
              overtimeMinutes: ot.extraMinutes,
              overtimeFee: ot.overtimeFee,
              grandTotal: newGrandTotal,
              hostShare: split.hostShare,
              platformCommission: split.platformCommission,
              status: ot.inGracePeriod ? 'active' : 'overtime',
            };
          }),
        };
      });
      pushToast({
        title: `Simulated +${minutesPastEnd}m overtime`,
        description: 'Grace period applied. Extra fee calculated live.',
        variant: 'warning',
      });
    },
    [commitState, pushToast]
  );

  const completeCheckout = useCallback(
    (bookingId: string): Booking | null => {
      let finalized: Booking | null = null;
      commitState((prev) => {
        const nowMs = Date.now();
        const bookings = prev.bookings.map((b) => {
          if (b.id !== bookingId) return b;
          const ot = calculateOvertime({
            endTimeIso: b.endTime,
            nowMs,
            appliedDynamicRate: b.appliedDynamicRate,
            gracePeriodMinutes: prev.config.gracePeriodMinutes,
            overtimeSurgeFactor: prev.config.overtimeSurgeFactor,
          });
          const overtimeMinutes = Math.max(b.overtimeMinutes, ot.extraMinutes);
          const overtimeFee = Math.max(b.overtimeFee, ot.overtimeFee);
          const grandTotal = b.baseTotal + overtimeFee;
          const split = calculateSplitPayout(grandTotal, b.commissionPercentApplied);
          finalized = {
            ...b,
            overtimeMinutes,
            overtimeFee,
            grandTotal,
            hostShare: split.hostShare,
            platformCommission: split.platformCommission,
            status: 'completed',
            checkedOutAt: new Date(nowMs).toISOString(),
          };
          return finalized;
        });
        return { ...prev, bookings };
      });
      pushToast({
        title: 'Checkout complete!',
        description: 'Host Wallet & Admin Financial Ledger updated atomically.',
        variant: 'success',
      });
      return finalized;
    },
    [commitState, pushToast]
  );

  const cancelBooking = useCallback(
    (bookingId: string) => {
      commitState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId ? { ...b, status: 'cancelled' } : b
        ),
      }));
      pushToast({
        title: 'Booking cancelled',
        description: 'Slot immediately released back to live map.',
        variant: 'info',
      });
    },
    [commitState, pushToast]
  );

  const createSpace = useCallback(
    (input: CreateSpaceInput): ParkingSpace => {
      const autoApprove = state.config.autoApproveDemoMode;
      const newSpace: ParkingSpace = {
        id: `sp-${input.city.toLowerCase()}-${Date.now().toString(36)}`,
        hostId: state.activeHostId || 'host-01',
        hostName: input.hostName.trim() || 'Homeowner Host',
        hostPhone: input.hostPhone.trim() || '+91 98260 00000',
        title: input.title.trim(),
        address: input.address.trim(),
        locality: input.locality.trim(),
        city: input.city,
        lat: input.lat,
        lng: input.lng,
        photoUrl: input.photoUrl,
        dimensions: input.dimensions,
        lengthM: input.lengthM,
        widthM: input.widthM,
        carCapacity: input.carCapacity,
        bikeCapacity: input.bikeCapacity,
        baseRateCar: input.baseRateCar,
        baseRateBike: input.baseRateBike,
        amenities: input.amenities,
        operatingHours: input.operatingHours,
        isOpen: true,
        approvalStatus: autoApprove ? 'approved' : 'pending',
        rating: 5.0,
        reviewCount: 0,
        createdAt: new Date().toISOString(),
        gateQrEnabled: true,
      };

      commitState((prev) => ({
        ...prev,
        spaces: [newSpace, ...prev.spaces],
        selectedCity: newSpace.city,
      }));

      pushToast({
        title: autoApprove ? 'Listing live immediately!' : 'Submitted for Admin KYC',
        description: autoApprove
          ? `${newSpace.title} is now visible on the live map.`
          : `${newSpace.title} queued for Admin approval.`,
        variant: 'success',
      });

      return newSpace;
    },
    [state.activeHostId, state.config.autoApproveDemoMode, commitState, pushToast]
  );

  const toggleSpaceOpen = useCallback(
    (spaceId: string) => {
      commitState((prev) => ({
        ...prev,
        spaces: prev.spaces.map((s) =>
          s.id === spaceId ? { ...s, isOpen: !s.isOpen } : s
        ),
      }));
      pushToast({
        title: 'Space status updated',
        description: 'Live map pins updated in real time.',
        variant: 'info',
      });
    },
    [commitState, pushToast]
  );

  const verifyOtpCheckInOut = useCallback(
    (spaceId: string, otpCode: string) => {
      const clean = otpCode.trim();
      const target = state.bookings.find(
        (b) =>
          b.spaceId === spaceId &&
          b.otpCode === clean &&
          (b.status === 'reserved' || b.status === 'active' || b.status === 'overtime')
      );
      if (!target) {
        pushToast({
          title: 'Invalid OTP',
          description: `No active or reserved booking matches OTP "${clean}".`,
          variant: 'error',
        });
        return { ok: false, message: 'No matching active booking found for this OTP.' };
      }
      if (target.status === 'reserved') {
        commitState((prev) => ({
          ...prev,
          bookings: prev.bookings.map((b) =>
            b.id === target.id
              ? { ...b, status: 'active', checkedInAt: new Date().toISOString() }
              : b
          ),
        }));
        pushToast({
          title: 'Check-In verified!',
          description: `${target.vehiclePlate} checked into Bay ${target.bayLabel || 'assigned'}.`,
          variant: 'success',
        });
        return {
          ok: true,
          action: 'checked-in' as const,
          message: `${target.driverName} (${target.vehiclePlate}) checked in.`,
        };
      }

      completeCheckout(target.id);
      return {
        ok: true,
        action: 'checked-out' as const,
        message: `${target.driverName} (${target.vehiclePlate}) checked out & settled.`,
      };
    },
    [state.bookings, commitState, completeCheckout, pushToast]
  );

  const updateSpaceApproval = useCallback(
    (spaceId: string, status: ApprovalStatus) => {
      const space = state.spaces.find((s) => s.id === spaceId);
      commitState((prev) => ({
        ...prev,
        spaces: prev.spaces.map((s) =>
          s.id === spaceId ? { ...s, approvalStatus: status } : s
        ),
      }));
      pushToast({
        title:
          status === 'approved'
            ? 'KYC Approved & Published Live'
            : status === 'rejected'
              ? 'Listing Rejected'
              : 'Listing Moved to Pending',
        description: space
          ? `${space.title} (${space.city}) updated on the live map.`
          : undefined,
        variant: status === 'approved' ? 'success' : status === 'rejected' ? 'warning' : 'info',
      });
    },
    [state.spaces, commitState, pushToast]
  );

  const updateConfig = useCallback(
    (partial: Partial<PlatformConfig>) => {
      commitState((prev) => ({
        ...prev,
        config: { ...prev.config, ...partial },
      }));
    },
    [commitState]
  );

  const resetDemoData = useCallback(() => {
    const fresh: PersistedState = {
      spaces: SEED_SPACES,
      bookings: SEED_BOOKINGS,
      vehicles: SEED_VEHICLES,
      config: DEFAULT_PLATFORM_CONFIG,
      selectedCity: 'Bhilai',
      activeHostId: 'host-01',
      updatedAt: Date.now(),
    };
    commitState(() => fresh);
    pushToast({
      title: 'Demo reset complete',
      description: 'Pre-seeded Bhilai, Durg & Raipur data restored.',
      variant: 'info',
    });
  }, [commitState, pushToast]);

  const value = useMemo<SthavyaContextValue>(
    () => ({
      hydrated,
      role,
      setRole,
      selectedCity: state.selectedCity,
      setSelectedCity,
      activeNavTab,
      setActiveNavTab,
      spaces: state.spaces,
      bookings: state.bookings,
      vehicles: state.vehicles,
      config: state.config,
      activeHostId: state.activeHostId,
      setActiveHostId,
      userLocation,
      setUserLocation,
      toasts,
      dismissToast,
      pushToast,
      addVehicle,
      removeVehicle,
      createBooking,
      extendBooking,
      simulateOvertime,
      completeCheckout,
      cancelBooking,
      createSpace,
      toggleSpaceOpen,
      verifyOtpCheckInOut,
      updateSpaceApproval,
      updateConfig,
      resetDemoData,
    }),
    [
      hydrated,
      role,
      setRole,
      state,
      setSelectedCity,
      activeNavTab,
      setActiveHostId,
      userLocation,
      toasts,
      dismissToast,
      pushToast,
      addVehicle,
      removeVehicle,
      createBooking,
      extendBooking,
      simulateOvertime,
      completeCheckout,
      cancelBooking,
      createSpace,
      toggleSpaceOpen,
      verifyOtpCheckInOut,
      updateSpaceApproval,
      updateConfig,
      resetDemoData,
    ]
  );

  return <SthavyaContext.Provider value={value}>{children}</SthavyaContext.Provider>;
}

export function useSthavya() {
  const ctx = useContext(SthavyaContext);
  if (!ctx) {
    throw new Error('useSthavya must be used inside <SthavyaProvider>');
  }
  return ctx;
}
