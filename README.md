<<<<<<< HEAD
# STHAVYA — Smart Peer-to-Peer Residential Parking Marketplace

**STHAVYA** is a production-grade, responsive, PWA-installable full-stack web application built for the **Bhilai, Durg, and Raipur (Chhattisgarh)** pilot corridor. It turns underutilized residential driveways, porches, and private compounds into verified, bookable smart parking bays with:

- **Live GPS Interactive Map** (Leaflet + CartoDB Voyager / OpenStreetMap tiles — zero API-key risk)
- **Procedural Three.js / React Three Fiber 3D Visualizations** (Hero Isometric Driveway, Interactive 3D Bay Selector, and Host 3D Driveway Configurator — zero external `.glb` URLs)
- **Real-Time Multi-Tab Sync** (`localStorage` + `BroadcastChannel` out of the box, offline-first for stage demos)
- **Explainable Dynamic Demand Pricing**, **Zero Double-Booking Slot Locking**, **Grace Period + Automated Overtime Billing**, and **85/15 Split-Payout Accounting**
- **Simulated UPI Checkout Sandbox** (`GPay`, `PhonePe`, `Paytm`, `UPI ID`) generating `TXN-STHV-XXXXXX` references, live `QRCodeSVG` passes, 4-digit OTPs, and digital invoices
- **Printable A5 Gate QR Sign** & **Live Admin KYC Approval Hub** with CSV ledger export

> **Complete file-by-file technical reference:** See [PROJECT_GUIDE.md](./PROJECT_GUIDE.md).

---

## Prerequisites

- **Node.js** `18+` (verified on `v24.19.0`)
- **npm** `9+` (verified on `11.17.0`)
- Modern browser with WebGL support (Chrome, Edge, Safari, Firefox) — automatic 2D SVG blueprint fallback is included if WebGL is unavailable.

---

## Quick Start — How to Run the Entire Project

### 1. Open the project folder
```bash
cd d:\sthavya
```

### 2. Install dependencies
```bash
npm install
```

### 3. Verify environment file
A pre-configured [`.env`](./.env) file is already included (and [`.env.example`](./.env.example) is provided as a template). **No external API keys are required** — STHAVYA runs completely offline-ready with `NEXT_PUBLIC_STORAGE_MODE="local"`.

### 4. Run in Development Mode (Hot Reload)
```bash
npm run dev
```
Open **http://localhost:3000** in your browser.

### 5. Build & Run in Production Mode (Recommended for Live Stage Pitch)
```bash
npm run build
npm run start
```
Open **http://localhost:3000**.

---

## Available npm Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts Next.js development server with fast refresh on port `3000`. |
| `npm run build` | Creates optimized production build (self-hosts `Plus Jakarta Sans`, compiles App Router bundles). |
| `npm run start` | Serves the production build on `http://localhost:3000`. |
| `npm run lint` | Runs ESLint (`next/core-web-vitals` + `next/typescript`). |
| `npx tsc --noEmit` | Runs strict TypeScript type checking without emitting files. |

---

## Live Pitch Demo Walkthrough (i-HUB Chhattisgarh)

1. **Multi-Tab Real-Time Sync:** Open `http://localhost:3000` in **two browser tabs side by side** (e.g., Tab 1 = `Driver`, Tab 2 = `Host` or `Admin`). Every approval, booking, toggle, and overtime update syncs live across tabs without refreshing.
2. **Driver — Live Map & 3D Showcase:**
   - Default view opens on the **Live Map** centered on **Bhilai** with clickable price-pill pins (`₹xx/hr` green = open, amber = 1 left, slate = full, violet `⚡` = surge).
   - Use the **City Switcher** (`Bhilai` | `Durg` | `Raipur` | `My GPS`) or filter chips (`4-Wheeler`, `2-Wheeler`, `CCTV Verified`, `Covered`, `Under ₹35/hr`, `Available Now`).
   - Switch to **3D Showcase** to interact with the procedural Isometric 3D Home & Driveway diorama.
3. **Driver — 3D Bay Selector & Simulated UPI Checkout:**
   - Click **Shankar Nagar Driveway** (pin or card).
   - Toggle **`[ Real Photo ] | [ 3D Bay View ]`** to inspect live bay states (`Open`, `Reserved`, `Occupied`) and click an open green bay to watch the preview vehicle glide in.
   - Click **Book Now** → pick Instant or Advance, duration, and vehicle plate → **Proceed to UPI Checkout** → **Pay ₹XX Now (Simulated)**.
   - After 1.5s processing, a `TXN-STHV-XXXXXX` reference, QR code, and 4-digit Gate OTP are generated.
4. **Driver — Overtime Simulation:**
   - Open **My Bookings** and click **`Simulate +25m Overtime`**.
   - The session immediately flips to **OVERTIME ALERT**, applies the 10-minute grace period, computes the extra rupee fee at `1.25×`, and updates checkout total, Host Wallet, and Admin Ledger.
   - Click **Scan Exit & Complete Checkout** to open the printable **Digital Invoice & Split Receipt**.
5. **Host — Onboarding Wizard & 3D Driveway Configurator:**
   - Switch top bar to **Host** → **List New Space**.
   - **Step 1:** Capture live GPS or drag the mini map pin.
   - **Step 2:** Resize driveway dimensions (`m × m`), car/bike capacity, and amenities — watch the **3D Driveway Configurator** rebuild live with tight-fit validation.
   - **Step 3:** Capture a live camera photo (or choose from gallery) — compressed locally as Base64.
   - **Step 4:** Set hourly rates and **Submit for KYC Approval**.
   - Visit **Gate QR Sign** to preview/print an A5 **VERIFIED STHAVYA PARKING** standee with centered logo cutout.
6. **Admin — Live KYC Approval, Config & CSV Ledger:**
   - Switch top bar to **Admin**.
   - Approve the pending **Civil Lines Bungalow Driveway** (or your newly registered Host space) — its pin appears instantly on the Driver Live Map in **Raipur**.
   - Drag the **Platform Commission %** slider (`5%–40%`, default `15%`) and edit **Grace Period (min)** to update pricing/split badges live.
   - Filter/search the **Financial Ledger** and click **Download CSV** for audit export.
7. **Reset Demo State:** Click the circular **Reset (`↻`)** icon in the top bar at any time to restore the initial Bhilai/Durg/Raipur seed data.

---

## PWA Installation & Mobile Wrapping (Capacitor-Ready)

- **Install as App (Android/iOS/Desktop Chrome):** Open the app served over `localhost` or HTTPS, then select **"Install App" / "Add to Home Screen"**. Uses `/public/manifest.json` (`theme_color: #1E32B8`) and `/public/sw.js`.
- **Mobile Viewport:** Below `768px` width, navigation switches automatically to the fixed bottom tab bar (`MobileBottomNav.tsx`).
- **Native `.apk` / `.ipa` Readiness:** All browser APIs (`geolocation`, `FileReader`, canvas compression, `window.print`) are isolated inside `src/lib/geoUtils.ts` so the UI can be wrapped with Capacitor without rewriting components.

---

## Troubleshooting

| Issue | Fix |
| :--- | :--- |
| **Port 3000 already in use** | Run `npx next dev -p 3001` or `npx next start -p 3001`. |
| **GPS blocked on desktop / indoors** | Clicking **My GPS** automatically falls back to a safe demo anchor inside the selected city so the route line and ETA still work live. |
| **3D canvas looks blank on low-end GPU** | `ThreeCanvasGuard` automatically falls back to a crisp 2D SVG bay blueprint if WebGL context is unavailable. |
| **Uploaded photos hit `localStorage` limit** | `compressImageFile()` compresses uploads to `960px` JPEG (`0.72` quality). Click **Reset Demo Data** if you need to clear old uploads. |
| **Stale state between demos** | Click the **↻** reset button in the top bar or clear `localStorage` key `sthavya_state_v1`. |
| **Map tiles slow on offline venue Wi-Fi** | Connect briefly so CartoDB tiles cache, or rely on the card list + 3D views which work 100% offline. |

---

## Tech Stack

- **Framework:** Next.js 14 (App Router), React 18, TypeScript (strict mode)
- **Styling:** Tailwind CSS 3, `lucide-react`, `Plus Jakarta Sans` (self-hosted via `next/font/google`)
- **Maps:** `leaflet`, `react-leaflet` (CartoDB Voyager / OpenStreetMap tiles)
- **3D:** `three`, `@react-three/fiber`, `@react-three/drei` (100% procedural geometry)
- **QR Codes:** `qrcode.react` (`QRCodeSVG`)
=======
# sthavya
>>>>>>> 1ce812eb7fa3b5f332f813bed9dec7c7304fbca6
