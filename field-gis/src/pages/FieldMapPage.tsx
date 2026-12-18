import React, { useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  Layers,
  Map as MapIcon,
  Crosshair,
  Plus,
  Minus,
  Info,
  X,
  CheckSquare,
  Camera,
  ClipboardList,
  ArrowUpRight,
} from 'lucide-react';
import { useFieldStore } from '../store/useFieldStore';
import { MobileOmanMap, MobileBasemapId } from '../components/MobileOmanMap';
import { FieldStatusPill } from '../components/MobileUI';
import { acquireFieldGps, distanceMeters } from '../services/deviceAdapters';
import { OMAN_FIELD_CENTER } from '../data/fieldDataset';

export const FieldMapPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const mapCtrlRef = useRef<{ zoomIn: () => void; zoomOut: () => void; goTo: (c: [number, number], z: number) => void } | null>(null);

  const {
    assets,
    workOrders,
    isOnline,
    gpsMode,
    gpsAccuracyThresholdM,
    currentGps,
    setCurrentGps,
    pushToast,
  } = useFieldStore();

  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(
    searchParams.get('asset') || 'NAP-SEE-0186'
  );
  const [searchText, setSearchText] = useState('');
  const [basemap, setBasemap] = useState<MobileBasemapId>('light');
  const [visibleLayers, setVisibleLayers] = useState({
    nodes: true,
    fiber: true,
    ducts: true,
    coverage: true,
  });
  const [activeSheet, setActiveSheet] = useState<'none' | 'layers' | 'basemap' | 'legend'>('none');
  const [sheetExpanded, setSheetExpanded] = useState(false);

  const filteredAssets = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return assets;
    return assets.filter(
      (a) =>
        a.id.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.assetType.toLowerCase().includes(q) ||
        a.wilayat.toLowerCase().includes(q)
    );
  }, [assets, searchText]);

  const selectedAsset = useMemo(
    () => (selectedAssetId ? assets.find((a) => a.id === selectedAssetId) || null : null),
    [assets, selectedAssetId]
  );

  const selectedCoords: [number, number] | null = selectedAsset?.point
    ? selectedAsset.point
    : selectedAsset?.path?.[0] || null;

  const distFromGps =
    selectedCoords && currentGps.latitude && currentGps.longitude
      ? Math.round(distanceMeters([currentGps.latitude, currentGps.longitude], selectedCoords))
      : null;

  const associatedTask = selectedAsset
    ? workOrders.find((w) => w.assetId === selectedAsset.id)
    : undefined;

  const handleRecenterGps = async () => {
    const fix = await acquireFieldGps(gpsMode, OMAN_FIELD_CENTER, gpsAccuracyThresholdM);
    setCurrentGps(fix);
    if (fix.latitude && fix.longitude) {
      mapCtrlRef.current?.goTo([fix.latitude, fix.longitude], 15);
      pushToast({ type: fix.errorState ? 'warning' : 'success', title: fix.message });
    } else {
      pushToast({ type: 'error', title: 'GPS Fix Failed', message: fix.message });
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col overflow-hidden">
      {/* Floating Search Bar at Top */}
      <div className="absolute top-3 inset-x-3 z-[450]">
        <div className="bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl px-3 py-2 shadow-md flex items-center gap-2">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search NAP-SEE-0186, FDH, Seeb..."
            className="flex-1 bg-transparent text-[13px] font-medium focus:outline-none"
          />
          {searchText && (
            <button onClick={() => setSearchText('')} className="p-1 text-slate-400">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* GPS Accuracy Indicator Pill */}
        <div className="mt-2 inline-flex items-center gap-1.5 bg-[#161C30]/88 text-white text-[11px] font-semibold px-2.5 py-1 rounded-full shadow">
          <span
            className={`w-2 h-2 rounded-full ${
              currentGps.errorState ? 'bg-amber-400' : 'bg-emerald-400'
            }`}
          />
          {currentGps.latitude
            ? `GPS ±${currentGps.accuracyMeters}m (${currentGps.source})`
            : 'GPS Unavailable'}
        </div>
      </div>

      {/* Full-Viewport ArcGIS Mobile Map */}
      <div className="flex-1 min-h-0">
        <MobileOmanMap
          assets={filteredAssets}
          workOrders={workOrders}
          selectedAssetId={selectedAssetId}
          gpsPoint={
            currentGps.latitude && currentGps.longitude
              ? [currentGps.latitude, currentGps.longitude]
              : null
          }
          gpsAccuracyM={currentGps.accuracyMeters}
          isOnline={isOnline}
          basemap={basemap}
          visibleLayers={visibleLayers}
          zoom={14}
          mapCtrlRef={mapCtrlRef}
          onSelectAsset={(a) => {
            setSelectedAssetId(a.id);
            setSheetExpanded(false);
            if (a.point) mapCtrlRef.current?.goTo(a.point, 15);
          }}
        />
      </div>

      {/* One-Handed Floating Map Controls (Right Thumb Zone) */}
      <div className="absolute right-3 top-28 z-[450] flex flex-col gap-2">
        <button
          onClick={() => setActiveSheet(activeSheet === 'layers' ? 'none' : 'layers')}
          className="w-11 h-11 rounded-2xl bg-white/95 border border-slate-200 shadow-md flex items-center justify-center text-[#172033]"
          aria-label="Layer selector"
        >
          <Layers className="w-5 h-5 text-[#74158C]" />
        </button>
        <button
          onClick={() => setActiveSheet(activeSheet === 'basemap' ? 'none' : 'basemap')}
          className="w-11 h-11 rounded-2xl bg-white/95 border border-slate-200 shadow-md flex items-center justify-center text-[#172033]"
          aria-label="Basemap selector"
        >
          <MapIcon className="w-5 h-5 text-[#009CA6]" />
        </button>
        <button
          onClick={() => mapCtrlRef.current?.zoomIn()}
          className="w-11 h-11 rounded-2xl bg-white/95 border border-slate-200 shadow-md flex items-center justify-center text-[#172033]"
          aria-label="Zoom in"
        >
          <Plus className="w-5 h-5" />
        </button>
        <button
          onClick={() => mapCtrlRef.current?.zoomOut()}
          className="w-11 h-11 rounded-2xl bg-white/95 border border-slate-200 shadow-md flex items-center justify-center text-[#172033]"
          aria-label="Zoom out"
        >
          <Minus className="w-5 h-5" />
        </button>
        <button
          onClick={() => void handleRecenterGps()}
          className="w-11 h-11 rounded-2xl bg-[#74158C] text-white shadow-md flex items-center justify-center"
          aria-label="Recenter GPS"
        >
          <Crosshair className="w-5 h-5" />
        </button>
        <button
          onClick={() => setActiveSheet(activeSheet === 'legend' ? 'none' : 'legend')}
          className="w-11 h-11 rounded-2xl bg-white/95 border border-slate-200 shadow-md flex items-center justify-center text-[#172033]"
          aria-label="Map legend"
        >
          <Info className="w-5 h-5 text-slate-600" />
        </button>
      </div>

      {/* Layer / Basemap / Legend Bottom Sheet */}
      {activeSheet !== 'none' && (
        <div className="absolute inset-x-0 bottom-0 z-[520] bg-white rounded-t-3xl p-4 shadow-2xl border-t border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[15px] font-extrabold text-[#172033] capitalize">{activeSheet}</h3>
            <button onClick={() => setActiveSheet('none')} className="p-1.5 rounded-full bg-slate-100">
              <X className="w-4 h-4" />
            </button>
          </div>
          {activeSheet === 'layers' && (
            <div className="space-y-2 text-sm">
              {[
                ['nodes', 'Network Nodes (POP, OLT, FDH, NAP, Chambers)'],
                ['fiber', 'Fiber & Backbone Routes'],
                ['ducts', 'HDPE Ducts & Corridors'],
                ['coverage', 'FTTH Coverage Areas'],
              ].map(([k, lbl]) => (
                <label
                  key={k}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200"
                >
                  <span className="font-semibold text-xs">{lbl}</span>
                  <input
                    type="checkbox"
                    checked={visibleLayers[k as keyof typeof visibleLayers]}
                    onChange={(e) =>
                      setVisibleLayers((v) => ({ ...v, [k]: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#74158C]"
                  />
                </label>
              ))}
            </div>
          )}
          {activeSheet === 'basemap' && (
            <div className="grid grid-cols-3 gap-2 text-xs">
              {([
                ['light', 'Light Gray'],
                ['street', 'Esri Street'],
                ['satellite', 'Satellite'],
              ] as [MobileBasemapId, string][]).map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => {
                    setBasemap(id);
                    setActiveSheet('none');
                  }}
                  className={`py-3 px-2 rounded-xl border font-bold ${
                    basemap === id
                      ? 'bg-[#74158C] text-white border-[#74158C]'
                      : 'bg-slate-50 border-slate-200 text-[#172033]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          {activeSheet === 'legend' && (
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-700">
              <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-sm bg-[#74158C]" /> POP</div>
              <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-sm bg-[#2563EB]" /> OLT</div>
              <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-sm bg-[#D97706]" /> FDH</div>
              <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-[#009CA6]" /> NAP</div>
              <div className="flex items-center gap-2"><span className="w-4 h-0.5 bg-[#009CA6]" /> Access Fiber</div>
              <div className="flex items-center gap-2"><span className="w-4 border-t-2 border-dashed border-[#AD008B]" /> Planned Fiber</div>
            </div>
          )}
        </div>
      )}

      {/* DRAGGABLE / EXPANDABLE SELECTED ASSET BOTTOM SHEET */}
      {selectedAsset && activeSheet === 'none' && (
        <div className="absolute inset-x-0 bottom-0 z-[480] bg-white rounded-t-3xl px-4 pt-2 pb-4 shadow-[0_-12px_32px_rgba(22,28,48,0.16)] border-t border-slate-200">
          <button
            onClick={() => setSheetExpanded((s) => !s)}
            className="w-full py-1.5 flex justify-center"
            aria-label="Expand asset sheet"
          >
            <span className="w-10 h-1 rounded-full bg-slate-300" />
          </button>

          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-extrabold text-[#74158C]">
                  {selectedAsset.id}
                </span>
                <FieldStatusPill status={selectedAsset.verificationStatus} />
              </div>
              <h3 className="text-[15px] font-extrabold text-[#172033] truncate mt-0.5">
                {selectedAsset.name}
              </h3>
              <p className="text-[12px] text-slate-500">
                {selectedAsset.assetType} • {selectedAsset.operationalStatus}
                {distFromGps !== null && ` • ${distFromGps}m away`}
              </p>
            </div>
            <button
              onClick={() => setSelectedAssetId(null)}
              className="p-1.5 rounded-full bg-slate-100 text-slate-500"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {sheetExpanded && selectedCoords && (
            <div className="mt-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
              <div>
                Coordinates:{' '}
                <strong className="font-mono">
                  {selectedCoords[0].toFixed(5)}° N, {selectedCoords[1].toFixed(5)}° E
                </strong>
              </div>
              <div>
                Project: <strong className="font-mono">{selectedAsset.associatedProjectId}</strong>
                {selectedAsset.capacitySummary && ` • ${selectedAsset.capacitySummary}`}
              </div>
            </div>
          )}

          {/* Thumb-Friendly Bottom Actions */}
          <div className="grid grid-cols-2 gap-2 mt-3">
            <button
              onClick={() => navigate(`/assets/${selectedAsset.id}`)}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-[#74158C] text-white text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <CheckSquare className="w-4 h-4" /> Verify Asset
            </button>
            <button
              onClick={() => navigate(`/capture/evidence?asset=${selectedAsset.id}`)}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-[#009CA6] text-white text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Camera className="w-4 h-4" /> Capture Evidence
            </button>
          </div>

          <div className="flex items-center justify-between mt-2 text-xs">
            <button
              onClick={() => navigate(`/assets/${selectedAsset.id}`)}
              className="font-bold text-[#74158C] flex items-center gap-1"
            >
              View Details <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            {associatedTask && (
              <button
                onClick={() => navigate(`/tasks?open=${associatedTask.id}`)}
                className="font-bold text-[#009CA6] flex items-center gap-1"
              >
                <ClipboardList className="w-3.5 h-3.5" /> Task {associatedTask.id}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
