# STHAVYA — Complete Project Architecture & File Reference

This document provides a complete, file-by-file breakdown of the **STHAVYA** codebase, data models, business logic formulas, 3D modules, brand rules, and verification status.

---

## 1. Complete Directory Tree

```text
d:\sthavya\
├── .env                                       # Active environment configuration (offline-ready defaults)
├── .env.example                               # Safe template for sharing or cloud backend setup
├── .eslintrc.json                             # ESLint config (next/core-web-vitals + next/typescript)
├── .gitignore                                 # Excludes node_modules, .next, and secret .env files
├── next.config.mjs                            # Next.js config (unoptimized images + transpile Three.js)
├── package.json                               # Dependencies and scripts
├── package-lock.json                          # Locked dependency tree
├── postcss.config.mjs                         # PostCSS ESM config (Tailwind + Autoprefixer)
├── tailwind.config.ts                         # Brand colors (#1E32B8, #0B0F19), fonts, animations
├── tsconfig.json                              # TypeScript strict configuration with @/* path alias
├── Sthavya_Logo.png                           # Original provided brand logo asset
├── README.md                                  # Quick-start guide & pitch demo walkthrough
├── PROJECT_GUIDE.md                           # This complete architecture & file-level reference
│
├── public/
│   ├── manifest.json                          # PWA manifest (standalone, #1E32B8, maskable logo)
│   ├── sw.js                                  # Service Worker (app-shell cache + tile pass-through)
│   └── assets/
│       ├── Sthavya_Logo.png                   # Public logo copy used by BrandLogo, PWA & Three.js
│       └── spaces/
│           ├── space-1.jpg                    # Shankar Nagar Driveway, Bhilai
│           ├── space-2.jpg                    # Civic Centre Sector 6 Yard, Bhilai
│           ├── space-3.jpg                    # Smriti Nagar Residency Porch, Bhilai
│           ├── space-4.jpg                    # Station Road Private Compound, Durg
│           ├── space-5.jpg                    # Pandri Market Residential Lot, Raipur
│           └── space-6.jpg                    # Civil Lines Bungalow Driveway, Raipur (Pending KYC)
│
└── src/
    ├── app/
    │   ├── globals.css                        # Tailwind layers, Leaflet pin styles, print CSS
    │   ├── layout.tsx                         # Root layout, Plus Jakarta Sans font, PWA meta, Provider
    │   └── page.tsx                           # Main adaptive shell routing Driver / Host / Admin views
    │
    ├── types/
    │   └── sthavya.ts                         # Strict TypeScript interfaces, enums & city presets
    │
    ├── lib/
    │   ├── seedData.ts                        # Pre-seeded spaces, vehicles, bookings & SVG fallback
    │   ├── pricingEngine.ts                   # Explainable Dynamic Demand Pricing Engine
    │   ├── overtimeEngine.ts                  # Grace Period & Automated Overtime Calculator
    │   ├── slotLockEngine.ts                  # Overlap prevention & live per-bay status builder
    │   ├── splitPayoutEngine.ts               # Configurable Host/Platform split calculator (85/15)
    │   ├── geoUtils.ts                        # GPS, Haversine, OTP/Txn ID, countdown & image compress
    │   └── store.tsx                          # React Context + localStorage + BroadcastChannel sync
    │
    └── components/
        ├── common/
        │   ├── BrandLogo.tsx                  # Reusable logo (lockup/mark/stacked + dark-surface badge)
        │   ├── SplashLoader.tsx               # 600ms skippable boot loader with Sthavya_Logo
        │   └── ToastContainer.tsx             # Live action notification toasts
        │
        ├── layout/
        │   ├── RoleSwitcherBar.tsx            # Top bar: Logo, Driver/Host/Admin toggle, City jump, Reset
        │   ├── DesktopSidebar.tsx             # Left sidebar (>=768px) with dark Admin mode & live split pill
        │   ├── MobileBottomNav.tsx            # Fixed bottom tab bar (<768px) for mobile PWA
        │   └── Footer.tsx                     # Dark footer with surface="dark" white-badged logo
        │
        ├── three/
        │   ├── ThreeCanvasGuard.tsx           # WebGL detection, ErrorBoundary, skeleton & 2D SVG fallback
        │   ├── ProceduralVehicles.tsx         # Sedan, Scooter, CCTV, Floating Pin & Logo QR Standee meshes
        │   ├── HeroIsometricScene.tsx         # Module A: Interactive Hero 3D isometric home diorama
        │   ├── BaySelector3D.tsx              # Module B: Interactive 3D bay picker with gliding vehicle
        │   └── HostDrivewayConfigurator3D.tsx # Module C: Real-time Host driveway size/capacity preview
        │
        ├── driver/
        │   ├── FilterBar.tsx                  # Search input, live count badge & horizontal filter chips
        │   ├── LiveParkingMap.tsx             # Leaflet map, custom price-pill pins, GPS beacon, route line
        │   ├── SpaceDetailSheet.tsx           # [Real Photo | 3D Bay View], pricing tooltip, Book CTA
        │   ├── BookingModal.tsx               # Instant/Advance, duration, plate picker, slot-lock check
        │   ├── SimulatedUpiModal.tsx          # GPay/PhonePe/Paytm/UPI ID mock checkout (1.5s spinner)
        │   ├── ActiveSessionCard.tsx          # Live QR, 4-digit OTP, countdown, +30m/+1hr, Simulate +25m
        │   ├── DigitalInvoiceModal.tsx        # Printable itemized tax invoice & split-payout receipt
        │   └── VehicleManager.tsx             # Save/remove vehicle plates (e.g., CG 07 AB 1234)
        │
        ├── host/
        │   ├── MiniGpsPinMap.tsx              # Draggable Leaflet GPS pin-drop map for onboarding Step 1
        │   ├── HostOnboardingWizard.tsx       # 4-step wizard: GPS, 3D Configurator, Live Photo, Pricing
        │   ├── HostDashboard.tsx              # Property cards, Open/Closed toggle, OTP verifier
        │   ├── HostEarningsWallet.tsx         # Gross vs Platform Fee vs Net Host Payout + history table
        │   └── PrintableGateQR.tsx            # A5 printable "VERIFIED STHAVYA PARKING" gate sign
        │
        └── admin/
            ├── AdminKPIHeader.tsx             # 4 KPI cards: Verified Hosts, Active, GBV, Revenue
            ├── KYCApprovalQueue.tsx           # Approve / Reject pending listings live onto Driver map
            ├── PlatformConfigPanel.tsx        # Commission % slider (5–40%), Grace Period, Surge, Auto-Approve
            └── FinancialLedger.tsx            # Searchable/filterable transaction table + CSV export
```

---

## 2. Core Configuration Files

| File | Purpose |
| :--- | :--- |
| `.env` / `.env.example` | Holds app identity, Bhilai pilot coordinates (`21.2121, 81.3733`), default pricing/overtime/commission params, `NEXT_PUBLIC_STORAGE_MODE="local"`, and blank placeholders for optional Supabase/Firebase/Razorpay cloud integrations. |
| `next.config.mjs` | Sets `reactStrictMode: true`, `images.unoptimized: true` (for static/PWA/Capacitor compatibility), and `transpilePackages: ['three', '@react-three/fiber', '@react-three/drei']`. |
| `tailwind.config.ts` | Defines brand tokens (`sthavya.blue: #1E32B8`, `sthavya.blue-hover: #162594`, `sthavya.ink: #0B0F19`), custom shadows (`card`, `float`, `pin`), and animations (`pulse-ring`, `slide-up`, `fade-in`). |
| `postcss.config.mjs` | ESM PostCSS configuration loading Tailwind CSS and Autoprefixer. |
| `tsconfig.json` | Strict TypeScript (`"strict": true`) with `@/*` mapped to `./src/*`. |
| `.eslintrc.json` | Extends `next/core-web-vitals` and `next/typescript` (`@next/next/no-img-element` disabled to support Base64 data URLs and static Capacitor assets). |
| `public/manifest.json` | PWA Web App Manifest with `display: "standalone"`, `theme_color: "#1E32B8"`, `background_color: "#FFFFFF"`, and `Sthavya_Logo.png` (`purpose: "any maskable"`). |
| `public/sw.js` | Network-first/stale-while-revalidate caching for same-origin app shell assets while passing through external map tiles cleanly. |

---

## 3. Core Data Models (`src/types/sthavya.ts`)

- **Roles & Statuses:** `UserRole` (`'driver' | 'host' | 'admin'`), `VehicleType` (`'car' | 'bike'`), `BookingStatus` (`'reserved' | 'active' | 'overtime' | 'completed' | 'cancelled'`), `ApprovalStatus` (`'pending' | 'approved' | 'rejected'`), `CityName` (`'Bhilai' | 'Durg' | 'Raipur'`).
- **`ParkingSpace`:** Full property record including GPS (`lat`, `lng`), dimensions (`lengthM`, `widthM`, `dimensions`), capacities (`carCapacity`, `bikeCapacity`), hourly rates, `amenities[]`, `isOpen`, `approvalStatus`, and Base64/local `photoUrl`.
- **`ParkingBay`:** Per-bay live state (`available`, `reserved`, `occupied`) consumed by `BaySelector3D.tsx`.
- **`Vehicle`:** Driver's saved plate (`CG 07 ST 2026`), type, and model.
- **`Booking`:** Complete transaction record with `appliedDynamicRate`, `demandLabel`, `baseTotal`, `overtimeMinutes`, `overtimeFee`, `grandTotal`, `hostShare`, `platformCommission`, `commissionPercentApplied`, `qrToken`, `otpCode`, `txnRef`, and timestamps.
- **`PlatformConfig`:** Live admin-tunable settings (`commissionPercent: 15`, `gracePeriodMinutes: 10`, `overtimeSurgeFactor: 1.25`, `minDemandMultiplier: 0.85`, `maxDemandMultiplier: 1.35`, `autoApproveDemoMode: false`).
- **`CITY_PRESETS`:** Center coordinates & zoom levels for `Bhilai`, `Durg`, and `Raipur`.

---

## 4. Business Logic Engines (`src/lib/`)

### 4.1 `pricingEngine.ts` — Dynamic Demand Pricing
```text
zoneOccupancyRatio = (active + reserved + overtime slots in city) / (total approved open slots in city)
rawMultiplier      = 0.85 + (0.50 × zoneOccupancyRatio)
multiplier         = clamp(rawMultiplier, minDemandMultiplier, maxDemandMultiplier)
dynamicHourlyRate  = max(5, round(baseRate × multiplier))
```
- **Labels:** `Low Demand` (`< 0.96`), `Standard` (`0.96–1.12`), `Peak Demand` (`> 1.12`).
- **Surge Flag (`⚡`):** Triggered when `zoneOccupancyRatio >= 0.75` or `multiplier > 1.12`.

### 4.2 `overtimeEngine.ts` — Grace Period & Overtime Billing
```text
extraMinutes = max(0, floor((now - endTime) / 60000))
If extraMinutes <= gracePeriodMinutes:
    billableMinutes = 0, overtimeFee = 0, inGracePeriod = extraMinutes > 0
Else:
    billableMinutes = extraMinutes - gracePeriodMinutes
    overtimeFee     = ceil(billableMinutes × (appliedDynamicRate / 60) × overtimeSurgeFactor)
```

### 4.3 `slotLockEngine.ts` — Zero Double-Booking Validator
- Checks overlap (`reqStart < bEnd && reqEnd > bStart`) across all bookings matching `spaceId`, `vehicleType`, and blocking statuses (`reserved`, `active`, `overtime`).
- Blocks booking creation when `remainingSlots <= 0` and computes `nextFreeInMinutes` for the map pin label.
- `buildSpaceBays()` maps active/reserved bookings to specific bay IDs (`C1`, `C2`, `B1`, etc.) for the 3D Bay Selector.

### 4.4 `splitPayoutEngine.ts` — Automated Revenue Split
```text
platformCommission = round((grandTotal × commissionPercent) / 100, 2)
hostShare          = round(grandTotal - platformCommission, 2)
```
Default: **85% Host / 15% STHAVYA**.

### 4.5 `geoUtils.ts` — Browser API & Capacitor-Ready Utilities
- `haversineDistanceKm()`, `formatDistance()`, `estimateDriveMinutes()`
- `generateTxnRef()` (`TXN-STHV-XXXXXX`), `generateOtpCode()` (4-digit), `formatCountdown()`
- `compressImageFile()` — resizes & compresses live camera/gallery uploads to Base64 JPEG (`maxWidth = 960px`, `quality = 0.72`).
- `getGoogleMapsNavUrl()` — external turn-by-turn navigation deep link.
- `safeGetCurrentPosition()` — promise-wrapped HTML5 Geolocation.

### 4.6 `store.tsx` — Real-Time Reactive Store
- Single source of truth via React Context (`useSthavya()`).
- Persists to `localStorage` under key `sthavya_state_v1`.
- Broadcasts every mutation over `BroadcastChannel('sthavya_realtime_sync_v1')` + listens to `window.storage` events so multiple tabs stay synchronized in real time.
- Runs a `15s` interval to automatically evaluate live bookings entering grace period or overtime.

---

## 5. Pre-Seeded Pilot Data (`src/lib/seedData.ts`)

| Space | City | Coordinates | Capacity | Base Rate (Car / Bike) | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Shankar Nagar Driveway | Bhilai | `21.2145, 81.3682` | 2 Cars / 4 Bikes | ₹30 / ₹15 | Approved |
| Civic Centre Sector 6 Yard | Bhilai | `21.2094, 81.3790` | 3 Cars / 5 Bikes | ₹35 / ₹15 | Approved |
| Smriti Nagar Residency Porch | Bhilai | `21.2280, 81.3350` | 2 Cars / 2 Bikes | ₹25 / ₹10 | Approved |
| Station Road Private Compound | Durg | `21.1938, 81.2849` | 4 Cars / 6 Bikes | ₹30 / ₹15 | Approved |
| Pandri Market Residential Lot | Raipur | `21.2560, 81.6510` | 3 Cars / 5 Bikes | ₹40 / ₹20 | Approved |
| Civil Lines Bungalow Driveway | Raipur | `21.2420, 81.6480` | 2 Cars / 3 Bikes | ₹35 / ₹15 | **Pending KYC** |

Also seeds:
- **2 Vehicles:** `CG 07 ST 2026` (Maruti Brezza ZXi) and `CG 04 MK 4812` (Honda Activa 6G).
- **4 Bookings:** 2 completed historical bookings (so Host Wallet & Admin Ledger show real values immediately) + 1 active car + 1 reserved bike in Shankar Nagar Driveway (so the 3D Bay Selector displays live occupied/reserved/open states immediately).

---

## 6. Three.js 3D Architecture (`src/components/three/`)

- **100% Procedural:** Built exclusively from Three.js primitives (`boxGeometry`, `cylinderGeometry`, `coneGeometry`, `dodecahedronGeometry`, and offscreen `<canvas>` textures). No external `.glb`/`.gltf` URLs.
- **Performance Guardrails:** Lazy-loaded via `next/dynamic` (`ssr: false`), capped at `dpr={[1, 1.5]}`, wrapped in `ThreeCanvasGuard` with WebGL detection and 2D SVG blueprint fallback.
- **Textures:** `ProceduralVehicles.tsx` generates canvas textures for the **Gate QR Standee** and **Floating Location Pin**, embedding `/assets/Sthavya_Logo.png` with `THREE.SRGBColorSpace` and disposing textures cleanly on unmount.

---

## 7. Brand Identity Guardrails (`BrandLogo.tsx`)

- **Color Palette:** Primary `#1E32B8` (cobalt upper curve), Hover `#162594`, Ink `#0B0F19` (black lower curve), Surface `#FFFFFF`.
- **Dark Surface Contrast Rule:** Whenever `surface="dark"` is passed (Admin sidebar, Footer), the logo mark is automatically wrapped in a white rounded badge container (`bg-white rounded-lg p-1 shadow-sm`) so the black lower curve always stays legible.
- **Anti-Clutter Rule:** `Sthavya_Logo.png` is intentionally **not** placed inside individual Leaflet map pins or repeated inside every parking list card.

---

## 8. Verified Build Status

- `npx tsc --noEmit` — **0 errors**
- `npm run lint` — **No ESLint warnings or errors**
- `npm run build` — **Compiled cleanly** (`135 kB` First Load JS)
- Live HTTP check — **200 OK** for `/`, `/manifest.json`, `/sw.js`, `/assets/Sthavya_Logo.png`, and all 6 `/assets/spaces/space-*.jpg` images.
