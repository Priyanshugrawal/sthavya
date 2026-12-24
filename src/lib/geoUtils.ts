/**
 * Geolocation & Capacitor-ready browser API helpers.
 * Wrapping browser APIs here lets the app transition cleanly into Capacitor native builds.
 */

export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  return `${km.toFixed(1)} km`;
}

export function estimateDriveMinutes(km: number): number {
  // Average urban speed in Bhilai/Durg/Raipur residential corridors ~ 22 km/h
  return Math.max(2, Math.round((km / 22) * 60));
}

export function generateTxnRef(): string {
  const num = Math.floor(100000 + Math.random() * 899999);
  return `TXN-STHV-${num}`;
}

export function generateOtpCode(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function formatCountdown(remainingMs: number): string {
  const abs = Math.abs(Math.floor(remainingMs / 1000));
  const h = Math.floor(abs / 3600);
  const m = Math.floor((abs % 3600) / 60);
  const s = abs % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  const sign = remainingMs < 0 ? '+' : '';
  return `${sign}${pad(h)}:${pad(m)}:${pad(s)}`;
}

export function parseDimensions(dim: string): { lengthM: number; widthM: number } {
  const matches = dim.match(/(\d+(?:\.\d+)?)\s*[x×X]\s*(\d+(?:\.\d+)?)/);
  if (matches) {
    return {
      lengthM: Math.max(4, Math.min(24, Number(matches[1]))),
      widthM: Math.max(3, Math.min(18, Number(matches[2]))),
    };
  }
  return { lengthM: 10, widthM: 5 };
}

/**
 * Compresses an uploaded/camera image file to a compact Base64 Data URL
 * so it fits comfortably inside localStorage across BroadcastChannel tabs.
 */
export function compressImageFile(
  file: File,
  maxWidth = 960,
  quality = 0.72
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function getGoogleMapsNavUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`;
}

export function safeGetCurrentPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('geolocation' in navigator)) {
      reject(new Error('Geolocation not supported in this browser'));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 9000,
      maximumAge: 15000,
    });
  });
}
