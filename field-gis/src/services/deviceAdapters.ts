import { GpsSourceKind } from '../contracts/sharedApiContract';

export type GpsSimulatorMode = 'device-or-sim' | 'strong-sim' | 'poor-sim' | 'unavailable' | 'denied';

export interface GpsFix {
  latitude: number | null;
  longitude: number | null;
  accuracyMeters: number | null;
  source: GpsSourceKind;
  timestamp: string;
  errorState?: 'unavailable' | 'denied' | 'poor-accuracy';
  message: string;
}

// Acquire device GPS via Browser Geolocation API (or Capacitor Geolocation plugin when packaged),
// with explicit demonstration fallback and edge-state support.
export async function acquireFieldGps(
  mode: GpsSimulatorMode,
  fallbackCenter: [number, number] = [23.6372, 58.1942],
  accuracyThresholdM = 5
): Promise<GpsFix> {
  const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  if (mode === 'denied') {
    return {
      latitude: null,
      longitude: null,
      accuracyMeters: null,
      source: 'Unavailable',
      timestamp: ts,
      errorState: 'denied',
      message: 'Location permission denied. Enable device location access or reposition pin manually.',
    };
  }

  if (mode === 'unavailable') {
    return {
      latitude: null,
      longitude: null,
      accuracyMeters: null,
      source: 'Unavailable',
      timestamp: ts,
      errorState: 'unavailable',
      message: 'GNSS satellite fix unavailable (underground chamber / shielded area).',
    };
  }

  if (mode === 'poor-sim') {
    return {
      latitude: Number((fallbackCenter[0] + 0.0003).toFixed(5)),
      longitude: Number((fallbackCenter[1] - 0.0002).toFixed(5)),
      accuracyMeters: 18.4,
      source: 'Simulated Oman GPS',
      timestamp: ts,
      errorState: 'poor-accuracy',
      message: `Poor GPS accuracy (±18.4m exceeds ${accuracyThresholdM}m threshold). Reacquire in open sky.`,
    };
  }

  if (mode === 'device-or-sim' && typeof navigator !== 'undefined' && navigator.geolocation) {
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 3500,
          maximumAge: 10000,
        });
      });
      const acc = Number((pos.coords.accuracy || 4.5).toFixed(1));
      return {
        latitude: Number(pos.coords.latitude.toFixed(5)),
        longitude: Number(pos.coords.longitude.toFixed(5)),
        accuracyMeters: acc,
        source: 'Device GPS',
        timestamp: ts,
        errorState: acc > accuracyThresholdM ? 'poor-accuracy' : undefined,
        message:
          acc > accuracyThresholdM
            ? `Device GPS accuracy ±${acc}m exceeds ${accuracyThresholdM}m target.`
            : `Live Device GPS fix (±${acc}m)`,
      };
    } catch {
      // Fall through cleanly to labeled Oman field simulation when browser geolocation isn't granted/available
    }
  }

  const jitterLat = (Math.random() - 0.5) * 0.00018;
  const jitterLng = (Math.random() - 0.5) * 0.00018;
  return {
    latitude: Number((fallbackCenter[0] + jitterLat).toFixed(5)),
    longitude: Number((fallbackCenter[1] + jitterLng).toFixed(5)),
    accuracyMeters: 1.4,
    source: 'Simulated Oman GPS',
    timestamp: ts,
    message: 'Simulated Oman Field GPS fix (±1.4m — consumer GPS, non-survey grade)',
  };
}

export function distanceMeters(a: [number, number], b: [number, number]): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const lat1 = toRad(a[0]);
  const lat2 = toRad(b[0]);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function pathLengthMeters(path: [number, number][]): number {
  let total = 0;
  for (let i = 0; i < path.length - 1; i++) {
    total += distanceMeters(path[i], path[i + 1]);
  }
  return Math.round(total);
}

export function polygonAreaSqMeters(ring: [number, number][]): number {
  if (ring.length < 3) return 0;
  const latFactor = 110574;
  const lngFactor = 111320 * Math.cos((23.6 * Math.PI) / 180);
  let area = 0;
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    const x1 = ring[i][1] * lngFactor;
    const y1 = ring[i][0] * latFactor;
    const x2 = ring[j][1] * lngFactor;
    const y2 = ring[j][0] * latFactor;
    area += x1 * y2 - x2 * y1;
  }
  return Math.round(Math.abs(area) / 2);
}
