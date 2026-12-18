import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { GitBranch, CheckCircle2, AlertTriangle, Box } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PageHeader, StatusBadge } from '../../components/ui/EnterpriseUI';
import { OmanGisMap } from '../../components/map/OmanGisMap';
import { getAssetCenter } from '../../services/arcgisAdapter';

const FTTH_CHAIN_IDS = [
  'POP-MCT-001',
  'OLT-MCT-012',
  'FBR-SEE-0079',
  'FDH-SEE-024',
  'SPL-SEE-0082',
  'FBR-SEE-0081',
  'NAP-SEE-0186',
  'BLD-SEE-0412',
];

const CONTAINMENT_IDS = ['DCT-SEE-0032', 'CHM-SEE-0048', 'MAN-SEE-0019', 'HND-SEE-0091'];

export const NetworkTopologyPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { assets, selectedAssetId, setSelectedAssetId } = useAppStore();

  const [flyTo, setFlyTo] = useState<{ center: [number, number]; zoom: number; key: number } | null>(null);

  useEffect(() => {
    const q = searchParams.get('asset');
    if (q) setSelectedAssetId(q);
    else if (!selectedAssetId) setSelectedAssetId('FDH-SEE-024');
  }, [searchParams]);

  const activeId = selectedAssetId || 'FDH-SEE-024';
  const activeAsset = useMemo(
    () => assets.find((a) => a.id === activeId) || assets[0],
    [assets, activeId]
  );

  const chainAssets = useMemo(
    () => FTTH_CHAIN_IDS.map((id) => assets.find((a) => a.id === id)).filter(Boolean) as typeof assets,
    [assets]
  );

  const containmentAssets = useMemo(
    () => CONTAINMENT_IDS.map((id) => assets.find((a) => a.id === id)).filter(Boolean) as typeof assets,
    [assets]
  );

  const handleSelect = (id: string) => {
    setSelectedAssetId(id);
    const a = assets.find((x) => x.id === id);
    if (a) setFlyTo({ center: getAssetCenter(a), zoom: 14, key: Date.now() });
  };

  return (
    <div className="p-5 max-w-[1600px] mx-auto space-y-4">
      <PageHeader
        title="Network Topology & Asset Details"
        subtitle="Split-screen synchronized geographic map and interactive schematic FTTH hierarchy (POP → OLT → Feeder → FDH → Splitter → Distribution → NAP → Premises)."
        badge="Utility Network Schematic"
        actions={
          <button
            onClick={() => navigate(`/network/tracing?start=${activeAsset.id}`)}
            className="px-3.5 py-1.5 bg-[#74158C] hover:bg-[#5f1173] text-white rounded text-xs font-semibold flex items-center gap-1.5"
          >
            <GitBranch className="w-3.5 h-3.5" /> Trace from {activeAsset.id}
          </button>
        }
      />

      {/* SPLIT WORKSPACE */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* LEFT: Interactive Schematic Topology Diagram */}
        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-md p-4 shadow-panel space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
            <div>
              <h2 className="text-sm font-bold text-[#172033]">
                End-to-End FTTH Schematic Hierarchy (Seeb / Al Hail Chain)
              </h2>
              <p className="text-xs text-slate-500">
                Click any node or physical structure below to highlight and center on the geographic map
              </p>
            </div>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Topology Validated
            </span>
          </div>

          {/* Interactive Schematic Nodes Flow */}
          <div className="overflow-x-auto pb-2">
            <div className="flex items-center gap-2 min-w-[740px] py-3 px-2 bg-slate-50 border border-slate-200 rounded-md">
              {chainAssets.map((node, idx) => {
                const isSelected = node.id === activeAsset.id;
                const util =
                  node.totalCapacity && node.usedCapacity !== undefined
                    ? `${node.usedCapacity}/${node.totalCapacity} ${node.capacityUnit}`
                    : node.lengthKm
                    ? `${node.lengthKm} km`
                    : `${node.connectedPremises ?? 12} drops`;
                return (
                  <React.Fragment key={node.id}>
                    <button
                      onClick={() => handleSelect(node.id)}
                      className={`p-2.5 rounded-md border text-left w-32 shrink-0 transition-all ${
                        isSelected
                          ? 'bg-[#74158C] text-white border-[#74158C] shadow-md scale-[1.03]'
                          : 'bg-white border-slate-200 hover:border-[#009CA6]'
                      }`}
                    >
                      <div
                        className={`text-[10px] font-bold uppercase tracking-wider ${
                          isSelected ? 'text-[#00E5F2]' : 'text-slate-400'
                        }`}
                      >
                        {node.assetType}
                      </div>
                      <div className="font-mono text-xs font-bold mt-0.5 truncate">{node.id}</div>
                      <div
                        className={`text-[11px] mt-1 truncate ${
                          isSelected ? 'text-purple-100' : 'text-slate-600'
                        }`}
                      >
                        {util}
                      </div>
                    </button>
                    {idx < chainAssets.length - 1 && (
                      <div className="w-5 h-[2px] bg-[#009CA6] shrink-0 relative">
                        <span className="absolute -right-1 -top-[3px] w-2 h-2 border-t-2 border-r-2 border-[#009CA6] rotate-45" />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* Physical Containment Relationships */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
              <Box className="w-3.5 h-3.5 text-[#009CA6]" /> Physical Containment & Civil Structures
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {containmentAssets.map((c) => {
                const isSel = c.id === activeAsset.id;
                const hasWarn = c.verificationStatus !== 'Verified';
                return (
                  <button
                    key={c.id}
                    onClick={() => handleSelect(c.id)}
                    className={`p-2.5 rounded border text-left transition-colors ${
                      isSel
                        ? 'border-[#74158C] bg-purple-50/60'
                        : 'border-slate-200 hover:border-[#009CA6] bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-bold text-[#74158C]">{c.id}</span>
                      {hasWarn && <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />}
                    </div>
                    <div className="text-xs font-semibold text-[#172033] mt-1 truncate">{c.assetType}</div>
                    <div className="text-[11px] text-slate-500 truncate">{c.verificationStatus}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Asset Attributes & Connectivity Validation */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-200 text-xs">
            <div className="p-3 rounded bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#172033]">Selected Node Properties</span>
                <StatusBadge status={activeAsset.verificationStatus} />
              </div>
              <div className="font-semibold text-[#74158C]">
                {activeAsset.id} — {activeAsset.name}
              </div>
              <div className="text-slate-600">
                Subtype: <strong>{activeAsset.subtype}</strong>
              </div>
              <div className="text-slate-600">
                Project: <strong className="font-mono">{activeAsset.associatedProjectId}</strong>
              </div>
              <div className="text-slate-600">
                Capacity:{' '}
                <strong>
                  {activeAsset.totalCapacity
                    ? `${activeAsset.usedCapacity} / ${activeAsset.totalCapacity} ${activeAsset.capacityUnit}`
                    : 'Passive / Linear'}
                </strong>
              </div>
            </div>

            <div className="p-3 rounded bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="font-bold text-[#172033]">Utility Network Rule Validation</div>
              <div className="flex items-center gap-1.5 text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>Parent-child containment rule valid</span>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>Optical splitter ratio & port budget consistent</span>
              </div>
              {activeAsset.verificationStatus !== 'Verified' ? (
                <div className="flex items-center gap-1.5 text-amber-700">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>Field verification pending ({activeAsset.verificationStatus})</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-emerald-700">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Sub-meter GNSS verification confirmed</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT: Synchronized Geographic Map */}
        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-md shadow-panel overflow-hidden h-[580px]">
          <OmanGisMap
            assets={assets}
            selectedAssetId={activeAsset.id}
            highlightAssetIds={[...FTTH_CHAIN_IDS, ...CONTAINMENT_IDS]}
            flyTo={flyTo || { center: [23.6312, 58.2045], zoom: 13, key: 'topo-init' }}
            showAllZoom={true}
            onSelectAsset={(a) => handleSelect(a.id)}
          />
        </div>
      </div>
    </div>
  );
};
