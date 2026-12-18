import { TelecomAsset } from '../types/gis';

export interface ArcGISServiceStatus {
  mode: 'Esri ArcGIS Maps SDK (MapView / SceneView)' | 'ArcGIS Enterprise Connected';
  portalUrl: string | null;
  utilityNetworkVersion: string;
  lastHeartbeat: string;
}

export function getArcGISServiceStatus(): ArcGISServiceStatus {
  const configuredPortal = import.meta.env.VITE_ARCGIS_PORTAL_URL as string | undefined;
  return {
    mode: configuredPortal
      ? 'ArcGIS Enterprise Connected'
      : 'Esri ArcGIS Maps SDK (MapView / SceneView)',
    portalUrl: configuredPortal || null,
    utilityNetworkVersion: 'ArcGIS Utility Network v6 (Simulated Telecom Domain)',
    lastHeartbeat: new Date().toISOString().slice(11, 19) + ' GST',
  };
}

// Haversine distance in meters between two [lat, lng] coordinates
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

// Minimum distance in meters from a point to a polyline path
export function pointToPathDistanceMeters(point: [number, number], path: [number, number][]): number {
  if (!path.length) return Infinity;
  let minD = Infinity;
  for (let i = 0; i < path.length; i++) {
    minD = Math.min(minD, distanceMeters(point, path[i]));
    if (i < path.length - 1) {
      // Sample intermediate points along segment for accurate buffer matching
      const a = path[i];
      const b = path[i + 1];
      for (let t = 0.2; t <= 0.8; t += 0.2) {
        const interp: [number, number] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        minD = Math.min(minD, distanceMeters(point, interp));
      }
    }
  }
  return minD;
}

export function getAssetCenter(asset: TelecomAsset): [number, number] {
  if (asset.point) return asset.point;
  if (asset.path && asset.path.length > 0) {
    return asset.path[Math.floor(asset.path.length / 2)];
  }
  if (asset.polygon && asset.polygon.length > 0) {
    const lat = asset.polygon.reduce((s, p) => s + p[0], 0) / asset.polygon.length;
    const lng = asset.polygon.reduce((s, p) => s + p[1], 0) / asset.polygon.length;
    return [lat, lng];
  }
  return [23.6139, 58.5922];
}

export type TraceMode = 'connected' | 'upstream' | 'downstream' | 'shortest-path';

export interface TraceResult {
  startAssetId: string;
  targetAssetId?: string;
  barrierIds: string[];
  mode: TraceMode;
  visitedAssets: TelecomAsset[];
  visitedEdges: [number, number][][];
  totalFiberLengthKm: number;
  executionMs: number;
  isSimulated: true;
}

export function runSimulatedUtilityNetworkTrace(
  assets: TelecomAsset[],
  startAssetId: string,
  mode: TraceMode,
  barrierIds: string[] = [],
  targetAssetId?: string
): TraceResult {
  const byId = new Map(assets.map((a) => [a.id, a]));
  const barriers = new Set(barrierIds);
  const visitedIds = new Set<string>();
  const visitedEdges: [number, number][][] = [];

  if (!byId.has(startAssetId) || barriers.has(startAssetId)) {
    return {
      startAssetId,
      targetAssetId,
      barrierIds,
      mode,
      visitedAssets: [],
      visitedEdges: [],
      totalFiberLengthKm: 0,
      executionMs: 142,
      isSimulated: true,
    };
  }

  if (mode === 'upstream') {
    let curr: TelecomAsset | undefined = byId.get(startAssetId);
    while (curr && !visitedIds.has(curr.id) && !barriers.has(curr.id)) {
      visitedIds.add(curr.id);
      if (curr.parentAssetId && byId.has(curr.parentAssetId) && !barriers.has(curr.parentAssetId)) {
        const parent = byId.get(curr.parentAssetId)!;
        visitedEdges.push([getAssetCenter(curr), getAssetCenter(parent)]);
        curr = parent;
      } else {
        break;
      }
    }
  } else if (mode === 'downstream') {
    const queue: string[] = [startAssetId];
    while (queue.length > 0) {
      const id = queue.shift()!;
      if (visitedIds.has(id) || barriers.has(id)) continue;
      visitedIds.add(id);
      const curr = byId.get(id);
      if (!curr) continue;
      // Children are assets whose parentAssetId === id or connected non-parent assets
      for (const candidate of assets) {
        if (candidate.parentAssetId === id && !visitedIds.has(candidate.id) && !barriers.has(candidate.id)) {
          visitedEdges.push([getAssetCenter(curr), getAssetCenter(candidate)]);
          queue.push(candidate.id);
        }
      }
    }
  } else if (mode === 'shortest-path' && targetAssetId && byId.has(targetAssetId)) {
    // BFS shortest path across connectedAssetIds
    const queue: string[][] = [[startAssetId]];
    const seen = new Set<string>([startAssetId]);
    let foundPath: string[] = [startAssetId];
    while (queue.length > 0) {
      const path = queue.shift()!;
      const last = path[path.length - 1];
      if (last === targetAssetId) {
        foundPath = path;
        break;
      }
      const node = byId.get(last);
      if (!node) continue;
      const neighbors = new Set<string>([
        ...(node.connectedAssetIds || []),
        ...(node.parentAssetId ? [node.parentAssetId] : []),
      ]);
      for (const candidate of assets) {
        if (candidate.parentAssetId === last) neighbors.add(candidate.id);
      }
      for (const nextId of neighbors) {
        if (!seen.has(nextId) && !barriers.has(nextId) && byId.has(nextId)) {
          seen.add(nextId);
          queue.push([...path, nextId]);
        }
      }
    }
    for (let i = 0; i < foundPath.length; i++) {
      visitedIds.add(foundPath[i]);
      if (i < foundPath.length - 1) {
        const a = byId.get(foundPath[i])!;
        const b = byId.get(foundPath[i + 1])!;
        visitedEdges.push([getAssetCenter(a), getAssetCenter(b)]);
      }
    }
  } else {
    // Connected trace BFS
    const queue: string[] = [startAssetId];
    while (queue.length > 0) {
      const id = queue.shift()!;
      if (visitedIds.has(id) || barriers.has(id)) continue;
      const curr = byId.get(id);
      if (!curr) continue;
      visitedIds.add(id);
      const neighbors = new Set<string>([
        ...(curr.connectedAssetIds || []),
        ...(curr.parentAssetId ? [curr.parentAssetId] : []),
      ]);
      for (const candidate of assets) {
        if (candidate.parentAssetId === id || candidate.connectedAssetIds.includes(id)) {
          neighbors.add(candidate.id);
        }
      }
      for (const nextId of neighbors) {
        if (!visitedIds.has(nextId) && !barriers.has(nextId) && byId.has(nextId)) {
          const next = byId.get(nextId)!;
          visitedEdges.push([getAssetCenter(curr), getAssetCenter(next)]);
          queue.push(nextId);
        }
      }
    }
  }

  const visitedAssets = Array.from(visitedIds)
    .map((id) => byId.get(id)!)
    .filter(Boolean);

  const totalFiberLengthKm = visitedAssets.reduce((sum, a) => sum + (a.lengthKm || 0), 0);

  return {
    startAssetId,
    targetAssetId,
    barrierIds,
    mode,
    visitedAssets,
    visitedEdges,
    totalFiberLengthKm: Number(totalFiberLengthKm.toFixed(2)),
    executionMs: 185,
    isSimulated: true,
  };
}

export function exportToCSV(filename: string, rows: object[]): void {
  if (!rows.length) return;
  const firstRow = rows[0] as Record<string, unknown>;
  const headers = Object.keys(firstRow);
  const escape = (val: unknown) => {
    const str = String(val ?? '');
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const csv = [
    headers.join(','),
    ...rows.map((r) => {
      const rec = r as Record<string, unknown>;
      return headers.map((h) => escape(rec[h])).join(',');
    }),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
