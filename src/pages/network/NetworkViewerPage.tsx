import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GitBranch,
  Share2,
  FolderKanban,
  Activity,
  ShieldAlert,
  ArrowUpRight,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { OmanGisMap } from '../../components/map/OmanGisMap';
import { StatusBadge } from '../../components/ui/EnterpriseUI';
import { GOVERNORATES, NATIONWIDE_TOTALS } from '../../data/omanGeography';
import { getAssetCenter, runSimulatedUtilityNetworkTrace } from '../../services/arcgisAdapter';
import { AssetCategory } from '../../types/gis';

export const NetworkViewerPage: React.FC = () => {
  const navigate = useNavigate();
  const { assets, selectedAssetId, setSelectedAssetId, selectedGovernorate, setSelectedGovernorate, setLastWorkspace } =
    useAppStore();

  React.useEffect(() => {
    setLastWorkspace('Telecommunications Network Viewer', '/network/viewer');
  }, []);

  const [categoryFilter, setCategoryFilter] = useState<'all' | AssetCategory>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Operational' | 'Planned'>('all');
  const [overlayMode, setOverlayMode] = useState<'connectivity' | 'capacity' | 'verification'>('connectivity');
  const [flyTo, setFlyTo] = useState<{ center: [number, number]; zoom: number; key: number } | null>(null);

  const filteredAssets = useMemo(() => {
    return assets.filter((a) => {
      if (categoryFilter !== 'all' && a.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && a.operationalStatus !== statusFilter) return false;
      if (selectedGovernorate !== 'All' && a.governorate !== selectedGovernorate) return false;
      return true;
    });
  }, [assets, categoryFilter, statusFilter, selectedGovernorate]);

  const selectedAsset = useMemo(
    () => assets.find((a) => a.id === selectedAssetId) || assets.find((a) => a.id === 'OLT-MCT-012') || assets[0],
    [assets, selectedAssetId]
  );

  // Highlight active connectivity chain for selected asset
  const connectedTrace = useMemo(
    () => runSimulatedUtilityNetworkTrace(assets, selectedAsset.id, 'connected'),
    [assets, selectedAsset.id]
  );

  const upstreamAsset = useMemo(
    () => (selectedAsset.parentAssetId ? assets.find((a) => a.id === selectedAsset.parentAssetId) : undefined),
    [assets, selectedAsset.parentAssetId]
  );

  const downstreamAssets = useMemo(
    () => assets.filter((a) => a.parentAssetId === selectedAsset.id),
    [assets, selectedAsset.id]
  );

  const capacityHeatCircles = useMemo(() => {
    if (overlayMode !== 'capacity') return [];
    return filteredAssets
      .filter((a) => a.totalCapacity && a.usedCapacity !== undefined && a.point)
      .map((a) => {
        const util = (a.usedCapacity || 0) / (a.totalCapacity || 1);
        return {
          center: a.point!,
          radius: 900,
          intensity: util,
          label: `${a.id}: ${Math.round(util * 100)}% utilized (${a.usedCapacity}/${a.totalCapacity} ${a.capacityUnit})`,
        };
      });
  }, [filteredAssets, overlayMode]);

  const unverifiedHighlightIds = useMemo(() => {
    if (overlayMode === 'verification') {
      return filteredAssets.filter((a) => a.verificationStatus !== 'Verified').map((a) => a.id);
    }
    return connectedTrace.visitedAssets.map((a) => a.id);
  }, [overlayMode, filteredAssets, connectedTrace]);

  return (
    <div className="h-[calc(100vh-56px)] flex flex-col bg-[#F5F7FB] overflow-hidden">
      {/* TOP NETWORK OPERATIONS FILTER BAR */}
      <div className="bg-white/75 backdrop-blur-xl border-b border-white/85 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold text-[#172033] mr-1">Network Operations Viewer</span>
          <span className="text-[11px] font-medium px-1.5 py-0.5 rounded bg-purple-50 text-[#74158C] border border-purple-200">
            Utility Network
          </span>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as typeof categoryFilter)}
            className="px-2.5 py-1 text-xs border border-slate-300 rounded bg-white font-medium"
          >
            <option value="all">All Network Domains</option>
            <option value="fiber_access">Fiber Access (POP, OLT, FDH, NAP)</option>
            <option value="transport">Transport (Backbone, DWDM)</option>
            <option value="physical_infra">Physical Infra (Ducts, Fiber, Chambers)</option>
            <option value="buildings">Buildings & Facilities</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="px-2.5 py-1 text-xs border border-slate-300 rounded bg-white font-medium"
          >
            <option value="all">Operational + Planned</option>
            <option value="Operational">Operational Only</option>
            <option value="Planned">Planned Rollout Only</option>
          </select>

          <select
            value={selectedGovernorate}
            onChange={(e) => {
              const gName = e.target.value;
              setSelectedGovernorate(gName);
              const g = GOVERNORATES.find((x) => x.name === gName);
              if (g) setFlyTo({ center: g.center, zoom: g.zoom, key: Date.now() });
              else setFlyTo({ center: [21.95, 57.15], zoom: 6, key: Date.now() });
            }}
            className="px-2.5 py-1 text-xs border border-slate-300 rounded bg-white font-medium"
          >
            <option value="All">Nationwide (All 11 Governorates)</option>
            {GOVERNORATES.map((g) => (
              <option key={g.id} value={g.name}>
                {g.name}
              </option>
            ))}
          </select>
        </div>

        {/* Overlay Toggle */}
        <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-md text-xs">
          {[
            { id: 'connectivity' as const, label: 'Connectivity Path', icon: <Share2 className="w-3.5 h-3.5" /> },
            { id: 'capacity' as const, label: 'Capacity Overlay', icon: <Activity className="w-3.5 h-3.5" /> },
            { id: 'verification' as const, label: 'Verification Gaps', icon: <ShieldAlert className="w-3.5 h-3.5" /> },
          ].map((ov) => (
            <button
              key={ov.id}
              onClick={() => setOverlayMode(ov.id)}
              className={`px-2.5 py-1 rounded font-medium flex items-center gap-1.5 transition-colors ${
                overlayMode === ov.id ? 'bg-white text-[#74158C] shadow-sm font-semibold' : 'text-slate-600'
              }`}
            >
              {ov.icon} {ov.label}
            </button>
          ))}
        </div>
      </div>

      {/* MAIN SPLIT WORKSPACE */}
      <div className="flex-1 flex min-h-0">
        {/* Map */}
        <div className="flex-1 relative min-w-0">
          <OmanGisMap
            assets={filteredAssets}
            selectedAssetId={selectedAsset.id}
            highlightAssetIds={unverifiedHighlightIds}
            traceEdges={overlayMode === 'connectivity' ? connectedTrace.visitedEdges : []}
            showHeatCircles={capacityHeatCircles}
            flyTo={flyTo}
            showAllZoom={selectedGovernorate !== 'All' || overlayMode === 'connectivity'}
            onSelectAsset={(a) => {
              setSelectedAssetId(a.id);
              setFlyTo({ center: getAssetCenter(a), zoom: 13, key: Date.now() });
            }}
          />

          {/* Compact Network Summary Overlay */}
          <div className="absolute top-3 left-3 z-[500] bg-white/95 backdrop-blur-sm border border-slate-200 rounded-md px-3.5 py-2.5 shadow-panel text-xs space-y-1">
            <div className="font-bold text-[#172033]">Nationwide Optical Footprint</div>
            <div className="flex items-center gap-3 text-slate-600">
              <span>
                <strong className="text-[#74158C]">{NATIONWIDE_TOTALS.backboneKm} km</strong> Backbone
              </span>
              <span>
                <strong className="text-[#009CA6]">{NATIONWIDE_TOTALS.accessFiberKm} km</strong> Access
              </span>
              <span>
                <strong>{NATIONWIDE_TOTALS.pops}</strong> POPs / <strong>{NATIONWIDE_TOTALS.olts}</strong> OLTs
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT CONNECTIVITY & UPSTREAM/DOWNSTREAM PANEL */}
        <div className="w-96 bg-white border-l border-slate-200 flex flex-col shrink-0 overflow-y-auto">
          <div className="p-4 border-b border-slate-200 bg-slate-50/70">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-[#74158C] bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                {selectedAsset.id}
              </span>
              <StatusBadge status={selectedAsset.operationalStatus} />
            </div>
            <h2 className="text-[15px] font-bold text-[#172033] mt-1.5">{selectedAsset.name}</h2>
            <p className="text-xs text-slate-500">
              {selectedAsset.assetType} ({selectedAsset.subtype}) • {selectedAsset.wilayat},{' '}
              {selectedAsset.governorate}
            </p>

            {/* Primary Network Actions */}
            <div className="grid grid-cols-3 gap-1.5 mt-3">
              <button
                onClick={() => navigate(`/network/topology?asset=${selectedAsset.id}`)}
                className="px-2 py-1.5 bg-[#74158C] hover:bg-[#5f1173] text-white rounded text-[11.5px] font-semibold flex items-center justify-center gap-1"
              >
                <Share2 className="w-3 h-3" /> Topology
              </button>
              <button
                onClick={() => navigate(`/network/tracing?start=${selectedAsset.id}`)}
                className="px-2 py-1.5 bg-[#009CA6] hover:bg-[#00828b] text-white rounded text-[11.5px] font-semibold flex items-center justify-center gap-1"
              >
                <GitBranch className="w-3 h-3" /> Trace
              </button>
              <button
                onClick={() => navigate('/planning/expansion')}
                className="px-2 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-[#172033] rounded text-[11.5px] font-semibold flex items-center justify-center gap-1"
              >
                <FolderKanban className="w-3 h-3" /> {selectedAsset.associatedProjectId.slice(-3)}
              </button>
            </div>
          </div>

          <div className="p-4 space-y-4 text-xs">
            {/* Upstream Parent */}
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Upstream Parent Asset
              </h3>
              {upstreamAsset ? (
                <button
                  onClick={() => {
                    setSelectedAssetId(upstreamAsset.id);
                    setFlyTo({ center: getAssetCenter(upstreamAsset), zoom: 13, key: Date.now() });
                  }}
                  className="w-full text-left p-2.5 rounded border border-slate-200 hover:border-[#74158C] flex items-center justify-between"
                >
                  <div>
                    <div className="font-mono font-bold text-[#74158C]">{upstreamAsset.id}</div>
                    <div className="font-medium text-[#172033]">{upstreamAsset.name}</div>
                    <div className="text-[11px] text-slate-500">{upstreamAsset.assetType}</div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-slate-400" />
                </button>
              ) : (
                <div className="p-2.5 rounded bg-slate-50 border border-slate-200 text-slate-500">
                  Top-level core / transit node
                </div>
              )}
            </div>

            {/* Downstream Children */}
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Downstream Connected Assets ({downstreamAssets.length})
              </h3>
              {downstreamAssets.length === 0 ? (
                <div className="p-2.5 rounded bg-slate-50 border border-slate-200 text-slate-500">
                  Leaf termination asset or check full connected trace.
                </div>
              ) : (
                <div className="space-y-1.5">
                  {downstreamAssets.map((d) => (
                    <button
                      key={d.id}
                      onClick={() => {
                        setSelectedAssetId(d.id);
                        setFlyTo({ center: getAssetCenter(d), zoom: 14, key: Date.now() });
                      }}
                      className="w-full text-left p-2.5 rounded border border-slate-200 hover:border-[#009CA6] flex items-center justify-between"
                    >
                      <div>
                        <div className="font-mono font-bold text-[#009CA6]">{d.id}</div>
                        <div className="font-medium text-[#172033]">{d.name}</div>
                        <div className="text-[11px] text-slate-500">
                          {d.assetType} • {d.verificationStatus}
                        </div>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-slate-400" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Connected Network Path Summary */}
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Highlighted Connected Circuit ({connectedTrace.visitedAssets.length} nodes)
              </h3>
              <div className="p-3 rounded bg-purple-50/40 border border-purple-200 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-600">Associated Project</span>
                  <span className="font-mono font-bold text-[#74158C]">{selectedAsset.associatedProjectId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Circuit Fiber Length</span>
                  <span className="font-semibold text-[#172033]">{connectedTrace.totalFiberLengthKm} km</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Verification Status</span>
                  <StatusBadge status={selectedAsset.verificationStatus} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
