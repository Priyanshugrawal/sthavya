export type UserRole = 'driver' | 'host' | 'admin';
export type VehicleType = 'car' | 'bike';
export type BookingStatus = 'reserved' | 'active' | 'overtime' | 'completed' | 'cancelled';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected';
export type CityName = 'Bhilai' | 'Durg' | 'Raipur';
export type AmenityType = 'CCTV' | 'Covered' | 'Security Gate' | 'EV Socket' | '24/7 Access';
export type BayStatus = 'available' | 'reserved' | 'occupied';

export interface ParkingBay {
  id: string;
  label: string;       // e.g., "C1", "C2", "B1"
  type: VehicleType;
  status: BayStatus;
  bookingId?: string;
}

export interface ParkingSpace {
  id: string;
  hostId: string;
  hostName: string;
  hostPhone: string;
  title: string;
  address: string;
  locality: string;
  city: CityName;
  lat: number;
  lng: number;
  photoUrl: string;           // Supports Base64 from live camera/file upload or local/seeded URL
  dimensions: string;         // e.g., "10m x 5m"
  lengthM: number;
  widthM: number;
  carCapacity: number;
  bikeCapacity: number;
  baseRateCar: number;        // ₹ per hour
  baseRateBike: number;       // ₹ per hour
  amenities: AmenityType[];
  operatingHours: string;     // e.g., "06:00 AM - 11:00 PM"
  isOpen: boolean;
  approvalStatus: ApprovalStatus;
  rating: number;
  reviewCount: number;
  createdAt: string;
  gateQrEnabled?: boolean;
}

export interface Vehicle {
  id: string;
  driverId: string;
  plateNumber: string;        // e.g., "CG 07 AB 1234"
  type: VehicleType;
  model: string;              // e.g., "Maruti Swift" or "Honda Activa"
}

export interface Booking {
  id: string;
  spaceId: string;
  spaceTitle: string;
  city: CityName;
  driverId: string;
  driverName: string;
  vehiclePlate: string;
  vehicleType: VehicleType;
  bayId?: string;
  bayLabel?: string;
  bookingMode: 'instant' | 'advance';
  startTime: string;          // ISO timestamp
  endTime: string;            // ISO timestamp
  durationHours: number;
  baseHourlyRate: number;
  appliedDynamicRate: number;
  demandLabel: 'Low Demand' | 'Standard' | 'Peak Demand';
  baseTotal: number;
  overtimeMinutes: number;
  overtimeFee: number;
  grandTotal: number;
  hostShare: number;
  platformCommission: number;
  commissionPercentApplied: number;
  qrToken: string;            // Unique verifiable string encoded in QR
  otpCode: string;            // 4-digit check-in/out OTP
  status: BookingStatus;
  txnRef: string;
  paymentMethod?: 'GPay' | 'PhonePe' | 'Paytm' | 'UPI ID';
  checkedInAt?: string;
  checkedOutAt?: string;
  createdAt?: string;
}

export interface PlatformConfig {
  commissionPercent: number;  // Default: 15 (matches i-HUB Pitch Deck 85% Host / 15% Platform)
  gracePeriodMinutes: number; // Default: 10
  overtimeSurgeFactor: number;// Default: 1.25
  minDemandMultiplier: number;// Default: 0.85
  maxDemandMultiplier: number;// Default: 1.35
  autoApproveDemoMode: boolean; // Default: false (so Admin KYC approval can be demoed live)
}

export interface DynamicPriceQuote {
  dynamicHourlyRate: number;
  baseRate: number;
  multiplier: number;
  zoneOccupancyRatio: number;
  occupancyPercent: number;
  isSurge: boolean;
  demandLabel: 'Low Demand' | 'Standard' | 'Peak Demand';
  explanation: string;
}

export interface OvertimeCalculation {
  extraMinutes: number;
  billableMinutes: number;
  inGracePeriod: boolean;
  overtimeFee: number;
}

export interface SlotAvailability {
  totalCapacity: number;
  overlappingCount: number;
  remainingSlots: number;
  isFull: boolean;
  nextFreeInMinutes: number | null;
  message: string;
}

export interface SplitPayoutBreakdown {
  grandTotal: number;
  commissionPercent: number;
  platformCommission: number;
  hostShare: number;
}

export interface CityPreset {
  name: CityName;
  lat: number;
  lng: number;
  zoom: number;
  tagline: string;
}

export const CITY_PRESETS: Record<CityName, CityPreset> = {
  Bhilai: {
    name: 'Bhilai',
    lat: 21.2121,
    lng: 81.3733,
    zoom: 14,
    tagline: 'Steel City Pilot Zone',
  },
  Durg: {
    name: 'Durg',
    lat: 21.1938,
    lng: 81.2849,
    zoom: 14,
    tagline: 'Station & Market Hub',
  },
  Raipur: {
    name: 'Raipur',
    lat: 21.2514,
    lng: 81.6495,
    zoom: 14,
    tagline: 'Capital Commercial Belt',
  },
};

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}
