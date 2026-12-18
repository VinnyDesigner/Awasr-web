import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Play, RotateCcw, Download, GitBranch, ShieldAlert, Info } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PageHeader, StatusBadge } from '../../components/ui/EnterpriseUI';
import { OmanGisMap } from '../../components/map/OmanGisMap';
import {
  runSimulatedUtilityNetworkTrace,
  TraceMode,
  TraceResult,
  getAssetCenter,
  exportToCSV,
} from '../../services/arcgisAdapter';

export const NetworkTracingPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { assets, setSelectedAssetId, pushToast } = useAppStore();

  const [startId, setStartId] = useState(searchParams.get('start') || 'FDH-SEE-024');
  const [targetId, setTargetId] = useState('DC-MCT-001');
  const [barrierId, setBarrierId] = useState<string>('');
  const [traceMode, setTraceMode] = useState<TraceMode>('connected');
  const [result, setResult] = useState<TraceResult | null>(null);
  const [flyTo, setFlyTo] = useState<{ center: [number, number]; zoom: number; key: number } | null>(null);

  const executeTrace = (modeOverride?: TraceMode, startOverride?: string) => {
    const s = startOverride || startId;
    const m = modeOverride || traceMode;
    const barriers = barrierId ? [barrierId] : [];
    const res = runSimulatedUtilityNetworkTrace(assets, s, m, barriers, targetId);
    setResult(res);
    const startAsset = assets.find((a) => a.id === s);
    if (startAsset) {
      setFlyTo({ center: getAssetCenter(startAsset), zoom: 12, key: Date.now() });
    }
    pushToast({
      type: 'success',
      title: `Simulated Utility Network Trace Complete (${res.executionMs} ms)`,
      message: `${res.visitedAssets.length} connected assets traced (${res.totalFiberLengthKm} km fiber).`,
    });
  };

  useEffect(() => {
    const s = searchParams.get('start');
    if (s) setStartId(s);
    const res = runSimulatedUtilityNetworkTrace(assets, s || startId, traceMode, [], targetId);
    setResult(res);
    const found = assets.find((a) => a.id === (s || startId));
    if (found) setFlyTo({ center: getAssetCenter(found), zoom: 12, key: Date.now() });
  }, []);

  const pointAssets = useMemo(() => assets.filter((a) => a.geometryType === 'Point'), [assets]);

  return (
    <div className="p-5 max-w-[1600px] mx-auto space-y-4">
      <PageHeader
        title="Network Connectivity & Tracing"
        subtitle="Execute connected, upstream, downstream, and shortest-path optical traces with optional isolation barriers."
        badge="Simulated Utility Network Trace"
        actions={
          result && (
            <button
              onClick={() =>
                exportToCSV(
                  `awasr_trace_${startId}_${traceMode}.csv`,
                  result.visitedAssets.map((a) => ({
                    AssetID: a.id,
                    Name: a.name,
                    Type: a.assetType,
                    Wilayat: a.wilayat,
                    Status: a.operationalStatus,
                    LengthKm: a.lengthKm ?? 0,
                  }))
                )
              }
              className="px-3.5 py-1.5 bg-white border border-slate-300 rounded text-xs font-semibold hover:bg-slate-50 flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Export Trace Results
            </button>
          )
        }
      />

      {/* Explicit Simulated UN Notice */}
      <div className="bg-blue-50 border border-blue-200 rounded-md px-4 py-2.5 text-xs text-blue-900 flex items-center gap-2">
        <Info className="w-4 h-4 text-blue-600 shrink-0" />
        <span>
          <strong>Simulation Mode:</strong> Traces execute against the synthetic AWASR Utility Network graph in
          browser memory. Production deployment connects directly to{' '}
          <strong>Esri ArcGIS Utility Network Server</strong> REST Trace endpoints.
        </span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* LEFT: Trace Controls & Results */}
        <div className="xl:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-md p-4 shadow-panel space-y-3 text-xs">
            <h2 className="text-sm font-bold text-[#172033] flex items-center gap-1.5">
              <GitBranch className="w-4 h-4 text-[#74158C]" /> Trace Configuration
            </h2>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Trace Type</label>
              <div className="grid grid-cols-2 gap-1.5">
                {([
                  ['connected', 'Connected Trace'],
                  ['upstream', 'Upstream (to Core)'],
                  ['downstream', 'Downstream (to NAP)'],
                  ['shortest-path', 'Path Analysis'],
                ] as [TraceMode, string][]).map(([m, label]) => (
                  <button
                    key={m}
                    onClick={() => setTraceMode(m)}
                    className={`px-2.5 py-2 rounded border font-semibold text-left ${
                      traceMode === m
                        ? 'bg-[#74158C] text-white border-[#74158C]'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Starting Point Asset</label>
              <select
                value={startId}
                onChange={(e) => setStartId(e.target.value)}
                className="w-full px-2.5 py-2 border border-slate-300 rounded bg-white"
              >
                {pointAssets.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.id} — {a.name} ({a.assetType})
                  </option>
                ))}
              </select>
            </div>

            {traceMode === 'shortest-path' && (
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Target Destination Asset</label>
                <select
                  value={targetId}
                  onChange={(e) => setTargetId(e.target.value)}
                  className="w-full px-2.5 py-2 border border-slate-300 rounded bg-white"
                >
                  {pointAssets.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.id} — {a.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5 text-amber-600" /> Optional Trace Barrier (Isolation)
              </label>
              <select
                value={barrierId}
                onChange={(e) => setBarrierId(e.target.value)}
                className="w-full px-2.5 py-2 border border-slate-300 rounded bg-white"
              >
                <option value="">None (No Barrier)</option>
                {pointAssets
                  .filter((a) => a.id !== startId)
                  .map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.id} — {a.name}
                    </option>
                  ))}
              </select>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                onClick={() => executeTrace()}
                className="flex-1 py-2 bg-[#74158C] hover:bg-[#5f1173] text-white rounded font-semibold flex items-center justify-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5" /> Run Trace
              </button>
              <button
                onClick={() => {
                  setBarrierId('');
                  setResult(null);
                }}
                className="px-3 py-2 border border-slate-300 rounded font-medium hover:bg-slate-50 flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Clear
              </button>
            </div>
          </div>

          {/* Trace Results List */}
          {result && (
            <div className="bg-white border border-slate-200 rounded-md p-4 shadow-panel space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-[#172033]">Trace Summary</h3>
                <span className="font-mono text-[11px] text-[#009CA6] font-semibold">
                  {result.visitedAssets.length} assets • {result.totalFiberLengthKm} km
                </span>
              </div>
              <div className="max-h-72 overflow-y-auto space-y-1.5 pr-1">
                {result.visitedAssets.map((a) => (
                  <div
                    key={a.id}
                    onClick={() => {
                      setSelectedAssetId(a.id);
                      setFlyTo({ center: getAssetCenter(a), zoom: 14, key: Date.now() });
                    }}
                    className="p-2 rounded border border-slate-200 hover:border-[#74158C] cursor-pointer flex items-center justify-between"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="font-mono font-bold text-[#74158C]">{a.id}</div>
                      <div className="font-medium text-[#172033] truncate">{a.name}</div>
                    </div>
                    <StatusBadge status={a.assetType} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: Map-Based Trace Visualization */}
        <div className="xl:col-span-8 bg-white border border-slate-200 rounded-md shadow-panel overflow-hidden h-[620px]">
          <OmanGisMap
            assets={assets}
            selectedAssetId={startId}
            highlightAssetIds={result ? result.visitedAssets.map((a) => a.id) : [startId]}
            traceEdges={result ? result.visitedEdges : []}
            flyTo={flyTo}
            showAllZoom={true}
            onSelectAsset={(a) => {
              setStartId(a.id);
              setSelectedAssetId(a.id);
              executeTrace(traceMode, a.id);
            }}
          />
        </div>
      </div>
    </div>
  );
};
