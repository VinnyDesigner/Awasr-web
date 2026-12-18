import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Play,
  Pause,
  Square,
  Undo2,
  Redo2,
  Crosshair,
  Save,
  Send,
  AlertTriangle,
} from 'lucide-react';
import { useFieldStore } from '../store/useFieldStore';
import { MobileOmanMap, MobileMapOverlayRoute } from '../components/MobileOmanMap';
import { GpsStatusChip } from '../components/MobileUI';
import { acquireFieldGps, pathLengthMeters, polygonAreaSqMeters } from '../services/deviceAdapters';
import { GeometryKind } from '../contracts/sharedApiContract';

export const AsBuiltCollectionPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    assets,
    gpsMode,
    gpsAccuracyThresholdM,
    currentGps,
    setCurrentGps,
    saveAsBuilt,
    pushToast,
  } = useFieldStore();

  const [geomType, setGeomType] = useState<GeometryKind>('LineString');
  const [collectingState, setCollectingState] = useState<'idle' | 'active' | 'paused'>('active');
  const [vertices, setVertices] = useState<[number, number][]>([
    [23.6425, 58.186],
    [23.6464, 58.1799],
  ]);
  const [redoStack, setRedoStack] = useState<[number, number][]>([]);
  const [showPlannedCompare, setShowPlannedCompare] = useState(true);

  const [routeType, setRouteType] = useState('48-Core Distribution Fiber');
  const [projectId] = useState('PRJ-2026-024');
  const [plannedRef] = useState('FBR-SEE-0094-PLN');
  const [startAssetId, setStartAssetId] = useState('FDH-SEE-024');
  const [endAssetId, setEndAssetId] = useState('NAP-SEE-0191');
  const [installStatus, setInstallStatus] = useState<'Installed' | 'Partially Installed' | 'Tested & Ready'>('Installed');
  const [deviations, setDeviations] = useState('Minor 2.5m sidewalk offset around utility culvert');
  const [notes, setNotes] = useState('');
  const [geomError, setGeomError] = useState<string | null>(null);

  const plannedAsset = assets.find((a) => a.id === plannedRef);
  const lengthM = useMemo(() => pathLengthMeters(vertices), [vertices]);
  const areaM2 = useMemo(() => polygonAreaSqMeters(vertices), [vertices]);

  const overlayRoutes: MobileMapOverlayRoute[] = [
    ...(showPlannedCompare && plannedAsset?.path
      ? [
          {
            id: 'planned-cmp',
            label: 'Planned Route',
            path: plannedAsset.path,
            color: '#AD008B',
            dashed: true,
            width: 3.5,
          },
        ]
      : []),
  ];

  const pushVertex = (pt: [number, number]) => {
    setVertices((v) => [...v, pt]);
    setRedoStack([]);
    setGeomError(null);
  };

  const handleUndo = () => {
    if (!vertices.length) return;
    const last = vertices[vertices.length - 1];
    setRedoStack((r) => [last, ...r]);
    setVertices((v) => v.slice(0, -1));
  };

  const handleRedo = () => {
    if (!redoStack.length) return;
    const next = redoStack[0];
    setRedoStack((r) => r.slice(1));
    setVertices((v) => [...v, next]);
  };

  const handleAddGpsVertex = async () => {
    const fallback = vertices[vertices.length - 1] || [23.6462, 58.1795];
    const fix = await acquireFieldGps(
      gpsMode,
      [fallback[0] + 0.0022, fallback[1] - 0.0038],
      gpsAccuracyThresholdM
    );
    setCurrentGps(fix);
    if (fix.latitude && fix.longitude) {
      pushVertex([fix.latitude, fix.longitude]);
      pushToast({ type: 'success', title: 'GPS Vertex Added', message: `${fix.latitude}, ${fix.longitude}` });
    } else {
      pushToast({ type: 'error', title: 'GPS Unavailable', message: 'Tap map to add vertex manually.' });
    }
  };

  const handleSave = (submitForQa: boolean) => {
    setGeomError(null);
    if (geomType === 'LineString' && vertices.length < 2) {
      setGeomError('Invalid geometry: Line collection requires at least 2 vertices.');
      return;
    }
    if (geomType === 'Polygon' && vertices.length < 3) {
      setGeomError('Invalid geometry: Polygon collection requires at least 3 vertices.');
      return;
    }
    if (geomType === 'Point' && vertices.length < 1) {
      setGeomError('Invalid geometry: Tap map or capture GPS point first.');
      return;
    }

    saveAsBuilt(
      {
        id: `ASB-${Date.now().toString().slice(-4)}`,
        geometryType: geomType,
        assetOrRouteType: routeType,
        projectId,
        plannedRouteRef: plannedRef,
        installedLengthMeters: lengthM,
        installationStatus: installStatus,
        startAssetId,
        endAssetId,
        coordinates: vertices,
        deviations,
        notes,
        gpsSource: currentGps.source,
        accuracyMeters: currentGps.accuracyMeters,
        syncStatus: 'Pending Sync',
        approvalStatus: submitForQa ? 'Under QA Review' : 'Draft',
        createdAt: new Date().toLocaleString(),
      },
      submitForQa
    );

    pushToast({
      type: 'success',
      title: submitForQa ? 'As-Built Submitted for Engineering QA' : 'As-Built Saved Offline',
      message: `${lengthM}m captured (${vertices.length} vertices).`,
    });
    navigate('/sync');
  };

  return (
    <div className="pb-28 space-y-3">
      {/* Consumer GPS Disclaimer */}
      <div className="mx-3.5 mt-3 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
        <strong>Positioning Notice:</strong> Mobile device GPS is consumer-grade (±1–5m) and does not
        automatically represent survey-grade GNSS accuracy.
      </div>

      {/* Geometry Mode & Collection Controls */}
      <div className="mx-3.5 bg-white border border-slate-200 rounded-2xl p-3 space-y-2.5 text-xs">
        <div className="flex items-center justify-between">
          <div className="flex gap-1">
            {(['Point', 'LineString', 'Polygon'] as GeometryKind[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGeomType(g)}
                className={`px-2.5 py-1 rounded-lg font-bold ${
                  geomType === g ? 'bg-[#74158C] text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {g === 'LineString' ? 'Line' : g}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-1 font-semibold text-[#AD008B]">
            <input
              type="checkbox"
              checked={showPlannedCompare}
              onChange={(e) => setShowPlannedCompare(e.target.checked)}
              className="accent-[#AD008B]"
            />
            Planned Diff
          </label>
        </div>

        {/* Map Canvas */}
        <div className="h-56 rounded-2xl overflow-hidden border border-slate-200 relative">
          <MobileOmanMap
            assets={assets.filter((a) => a.wilayat === 'Seeb')}
            overlayRoutes={overlayRoutes}
            draftPin={geomType === 'Point' ? vertices[vertices.length - 1] : null}
            draftPath={geomType === 'LineString' ? vertices : []}
            draftPolygon={geomType === 'Polygon' ? vertices : []}
            interactiveTap={collectingState === 'active'}
            center={[23.646, 58.18]}
            zoom={14}
            compact={true}
            onTapMapCoord={(lat, lng) => {
              if (collectingState === 'active') pushVertex([lat, lng]);
            }}
          />
          <div className="absolute bottom-2 left-2 z-[400] bg-white/95 rounded-lg px-2 py-1 text-[10.5px] font-bold shadow">
            {geomType === 'Polygon'
              ? `${vertices.length} pts • ${areaM2} m²`
              : `${vertices.length} pts • ${lengthM} m`}
          </div>
        </div>

        {/* Start / Pause / Stop / Undo / Redo / GPS Vertex */}
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setCollectingState(collectingState === 'active' ? 'paused' : 'active')}
              className={`min-h-[40px] px-3 rounded-xl font-bold flex items-center gap-1 ${
                collectingState === 'active'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-emerald-600 text-white'
              }`}
            >
              {collectingState === 'active' ? (
                <>
                  <Pause className="w-3.5 h-3.5" /> Pause
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" /> Resume
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setCollectingState('idle')}
              className="min-h-[40px] px-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold flex items-center gap-1"
            >
              <Square className="w-3.5 h-3.5" /> Stop
            </button>
          </div>

          <div className="flex gap-1">
            <button
              type="button"
              onClick={handleUndo}
              className="min-h-[40px] px-2.5 rounded-xl border border-slate-200"
              aria-label="Undo vertex"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              className="min-h-[40px] px-2.5 rounded-xl border border-slate-200"
              aria-label="Redo vertex"
            >
              <Redo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => void handleAddGpsVertex()}
              className="min-h-[40px] px-3 rounded-xl bg-[#009CA6] text-white font-bold flex items-center gap-1"
            >
              <Crosshair className="w-3.5 h-3.5" /> +GPS Pt
            </button>
          </div>
        </div>

        {/* Comparison Legend */}
        <div className="flex items-center gap-3 text-[10.5px] text-slate-600 pt-1">
          <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-[#009CA6]" /> Existing</span>
          <span className="flex items-center gap-1"><span className="w-3 border-t-2 border-dashed border-[#AD008B]" /> Planned</span>
          <span className="flex items-center gap-1"><span className="w-3 h-1 bg-[#16A34A]" /> Captured As-Built</span>
        </div>
      </div>

      <div className="mx-3.5">
        <GpsStatusChip gps={currentGps} thresholdM={gpsAccuracyThresholdM} />
      </div>

      {/* As-Built Attributes */}
      <div className="mx-3.5 bg-white border border-slate-200 rounded-2xl p-4 space-y-3 text-xs">
        <div className="text-[14px] font-extrabold text-[#172033]">As-Built Attributes</div>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block font-bold text-slate-600 mb-1">Route / Asset Type</label>
            <input
              type="text"
              value={routeType}
              onChange={(e) => setRouteType(e.target.value)}
              className="w-full min-h-[42px] px-2.5 rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-600 mb-1">Planned Ref</label>
            <input
              type="text"
              readOnly
              value={plannedRef}
              className="w-full min-h-[42px] px-2.5 rounded-xl border border-slate-200 bg-slate-50 font-mono"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-600 mb-1">Start Asset</label>
            <input
              type="text"
              value={startAssetId}
              onChange={(e) => setStartAssetId(e.target.value)}
              className="w-full min-h-[42px] px-2.5 rounded-xl border border-slate-300 font-mono"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-600 mb-1">End Asset</label>
            <input
              type="text"
              value={endAssetId}
              onChange={(e) => setEndAssetId(e.target.value)}
              className="w-full min-h-[42px] px-2.5 rounded-xl border border-slate-300 font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block font-bold text-slate-600 mb-1">Installation Status</label>
          <select
            value={installStatus}
            onChange={(e) => setInstallStatus(e.target.value as typeof installStatus)}
            className="w-full min-h-[42px] px-2.5 rounded-xl border border-slate-300 bg-white"
          >
            <option>Installed</option>
            <option>Partially Installed</option>
            <option>Tested & Ready</option>
          </select>
        </div>

        <div>
          <label className="block font-bold text-slate-600 mb-1">Observed Deviations vs Planned</label>
          <input
            type="text"
            value={deviations}
            onChange={(e) => setDeviations(e.target.value)}
            className="w-full min-h-[42px] px-2.5 rounded-xl border border-slate-300"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-600 mb-1">Engineering Notes</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full p-2.5 rounded-xl border border-slate-300"
          />
        </div>
      </div>

      {geomError && (
        <div className="mx-3.5 p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" /> {geomError}
        </div>
      )}

      {/* Sticky Footer */}
      <div className="fixed sm:absolute bottom-0 inset-x-0 bg-white border-t border-slate-200 p-3 pb-safe flex items-center gap-2 z-40">
        <button
          type="button"
          onClick={() => handleSave(false)}
          className="min-h-[46px] px-4 rounded-xl border border-slate-300 text-xs font-bold flex items-center gap-1"
        >
          <Save className="w-4 h-4" /> Save Offline
        </button>
        <button
          type="button"
          onClick={() => handleSave(true)}
          className="flex-1 min-h-[46px] rounded-xl bg-gradient-to-r from-[#74158C] to-[#AD008B] text-white text-sm font-bold flex items-center justify-center gap-1.5"
        >
          <Send className="w-4 h-4" /> Submit for Engineering QA
        </button>
      </div>
    </div>
  );
};
