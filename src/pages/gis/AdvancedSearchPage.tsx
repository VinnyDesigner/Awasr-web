import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Play, Download, Bookmark, History, Plus, Trash2 } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PageHeader, StatusBadge } from '../../components/ui/EnterpriseUI';
import { OmanGisMap } from '../../components/map/OmanGisMap';
import { WILAYATS } from '../../data/omanGeography';
import {
  getAssetCenter,
  pointToPathDistanceMeters,
  distanceMeters,
  exportToCSV,
} from '../../services/arcgisAdapter';
import { TelecomAsset } from '../../types/gis';

interface QueryClause {
  id: string;
  field: 'assetType' | 'verificationStatus' | 'operationalStatus' | 'wilayat' | 'governorate';
  operator: 'equals' | 'not_equals';
  value: string;
}

const SAVED_QUERIES = [
  {
    id: 'SQ-01',
    name: 'Unverified NAPs in Seeb within 250m of Planned Fiber',
    logic: 'AND' as const,
    clauses: [
      { id: 'c1', field: 'assetType' as const, operator: 'equals' as const, value: 'NAP' },
      { id: 'c2', field: 'verificationStatus' as const, operator: 'equals' as const, value: 'Unverified' },
      { id: 'c3', field: 'wilayat' as const, operator: 'equals' as const, value: 'Seeb' },
    ],
    spatialRelation: 'within-distance' as const,
    bufferMeters: 250,
    targetLayer: 'Planned Fiber Route',
  },
  {
    id: 'SQ-02',
    name: 'All Operational POPs & OLTs in Muscat Governorate',
    logic: 'AND' as const,
    clauses: [
      { id: 'c1', field: 'governorate' as const, operator: 'equals' as const, value: 'Muscat' },
      { id: 'c2', field: 'operationalStatus' as const, operator: 'equals' as const, value: 'Operational' },
    ],
    spatialRelation: 'within-boundary' as const,
    bufferMeters: 0,
    targetLayer: 'Muscat Boundary',
  },
  {
    id: 'SQ-03',
    name: 'Pending QA Planned Fiber Routes Nationwide',
    logic: 'AND' as const,
    clauses: [
      { id: 'c1', field: 'assetType' as const, operator: 'equals' as const, value: 'Fiber Route' },
      { id: 'c2', field: 'operationalStatus' as const, operator: 'equals' as const, value: 'Planned' },
    ],
    spatialRelation: 'none' as const,
    bufferMeters: 0,
    targetLayer: 'All Oman',
  },
];

export const AdvancedSearchPage: React.FC = () => {
  const navigate = useNavigate();
  const { assets, setSelectedAssetId, pushToast } = useAppStore();

  const [quickText, setQuickText] = useState('');
  const [logic, setLogic] = useState<'AND' | 'OR'>('AND');
  const [clauses, setClauses] = useState<QueryClause[]>(SAVED_QUERIES[0].clauses);
  const [spatialRelation, setSpatialRelation] = useState<
    'none' | 'within-boundary' | 'intersects' | 'within-distance'
  >('within-distance');
  const [boundaryWilayat, setBoundaryWilayat] = useState('Seeb');
  const [bufferMeters, setBufferMeters] = useState(250);
  const [hasRun, setHasRun] = useState(true);
  const [queryHistory, setQueryHistory] = useState<string[]>([
    'Unverified NAPs in Seeb within 250m of Planned Fiber (3 matches)',
  ]);
  const [flyTo, setFlyTo] = useState<{ center: [number, number]; zoom: number; key: number } | null>({
    center: [23.647, 58.18],
    zoom: 13,
    key: 1,
  });

  const plannedRoutes = useMemo(
    () => assets.filter((a) => a.geometryType === 'LineString' && a.operationalStatus === 'Planned' && a.path),
    [assets]
  );

  const results: TelecomAsset[] = useMemo(() => {
    if (!hasRun) return [];
    return assets.filter((asset) => {
      // Quick text filter
      if (quickText.trim()) {
        const q = quickText.toLowerCase();
        const matchQ =
          asset.id.toLowerCase().includes(q) ||
          asset.name.toLowerCase().includes(q) ||
          asset.wilayat.toLowerCase().includes(q);
        if (!matchQ) return false;
      }

      // Attribute clauses
      if (clauses.length > 0) {
        const evals = clauses.map((c) => {
          const val = String(asset[c.field] || '');
          return c.operator === 'equals' ? val === c.value : val !== c.value;
        });
        const attrPass = logic === 'AND' ? evals.every(Boolean) : evals.some(Boolean);
        if (!attrPass) return false;
      }

      // Spatial relationship
      if (spatialRelation === 'within-boundary') {
        if (asset.wilayat !== boundaryWilayat && asset.governorate !== boundaryWilayat) return false;
      } else if (spatialRelation === 'within-distance') {
        const pt = getAssetCenter(asset);
        const nearPlanned = plannedRoutes.some((r) =>
          r.path ? pointToPathDistanceMeters(pt, r.path) <= bufferMeters : false
        );
        if (!nearPlanned) return false;
      } else if (spatialRelation === 'intersects') {
        const w = WILAYATS.find((w) => w.name === boundaryWilayat);
        if (w && distanceMeters(getAssetCenter(asset), w.center) > 15000) return false;
      }

      return true;
    });
  }, [assets, quickText, clauses, logic, spatialRelation, boundaryWilayat, bufferMeters, plannedRoutes, hasRun]);

  const handleRunQuery = () => {
    setHasRun(true);
    const summary = `${clauses.map((c) => `${c.field}=${c.value}`).join(` ${logic} `)} (${results.length} matches)`;
    setQueryHistory((h) => [summary, ...h.slice(0, 6)]);
    if (results.length > 0) {
      setFlyTo({ center: getAssetCenter(results[0]), zoom: 13, key: Date.now() });
    }
    pushToast({
      type: 'success',
      title: 'Spatial Query Executed',
      message: `${results.length} matching telecom GIS features highlighted on map.`,
    });
  };

  const loadSavedQuery = (sq: (typeof SAVED_QUERIES)[number]) => {
    setLogic(sq.logic);
    setClauses(sq.clauses);
    setSpatialRelation(sq.spatialRelation);
    setBufferMeters(sq.bufferMeters || 250);
    setHasRun(true);
    if (sq.id === 'SQ-01') {
      setFlyTo({ center: [23.647, 58.18], zoom: 13, key: Date.now() });
    } else if (sq.id === 'SQ-02') {
      setFlyTo({ center: [23.595, 58.385], zoom: 11, key: Date.now() });
    } else {
      setFlyTo({ center: [21.95, 57.15], zoom: 6, key: Date.now() });
    }
  };

  return (
    <div className="p-5 max-w-[1600px] mx-auto space-y-4">
      <PageHeader
        title="Advanced Search & Spatial Query"
        subtitle="Build multi-condition attribute and spatial buffer queries across Oman telecom geodatabase layers."
        badge="Spatial Query Builder"
        actions={
          <button
            onClick={() =>
              exportToCSV(
                'awasr_spatial_query_results.csv',
                results.map((r) => ({
                  ID: r.id,
                  Name: r.name,
                  Type: r.assetType,
                  Wilayat: r.wilayat,
                  Governorate: r.governorate,
                  Verification: r.verificationStatus,
                  Operational: r.operationalStatus,
                }))
              )
            }
            className="px-3 py-1.5 bg-white border border-slate-300 rounded text-xs font-semibold hover:bg-slate-50 flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Export Results ({results.length})
          </button>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* LEFT QUERY BUILDER */}
        <div className="xl:col-span-5 space-y-4">
          {/* Saved Queries */}
          <div className="bg-white border border-slate-200 rounded-md p-4 shadow-panel">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              <Bookmark className="w-3.5 h-3.5 text-[#74158C]" /> Saved Demonstration Queries
            </div>
            <div className="space-y-1.5">
              {SAVED_QUERIES.map((sq) => (
                <button
                  key={sq.id}
                  onClick={() => loadSavedQuery(sq)}
                  className="w-full text-left px-3 py-2 rounded border border-slate-200 hover:border-[#74158C] hover:bg-purple-50/40 text-xs transition-colors"
                >
                  <div className="font-semibold text-[#172033]">{sq.name}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {sq.clauses.length} attribute conditions • Spatial: {sq.spatialRelation}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Visual Query Builder */}
          <div className="bg-white border border-slate-200 rounded-md p-4 shadow-panel space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#172033]">
                Attribute & Spatial Builder
              </span>
              <div className="flex items-center gap-1 text-xs">
                <span className="text-slate-500">Join:</span>
                {(['AND', 'OR'] as const).map((op) => (
                  <button
                    key={op}
                    onClick={() => setLogic(op)}
                    className={`px-2 py-0.5 rounded font-semibold ${
                      logic === op ? 'bg-[#74158C] text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {op}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={quickText}
                onChange={(e) => setQuickText(e.target.value)}
                placeholder="Optional Asset ID / Name filter (e.g., NAP-SEE)"
                className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded"
              />
            </div>

            <div className="space-y-2">
              {clauses.map((c) => (
                <div key={c.id} className="flex items-center gap-1.5 text-xs">
                  <select
                    value={c.field}
                    onChange={(e) =>
                      setClauses((prev) =>
                        prev.map((x) =>
                          x.id === c.id ? { ...x, field: e.target.value as QueryClause['field'] } : x
                        )
                      )
                    }
                    className="px-2 py-1.5 border border-slate-300 rounded bg-white"
                  >
                    <option value="assetType">Asset Type</option>
                    <option value="verificationStatus">Verification</option>
                    <option value="operationalStatus">Status</option>
                    <option value="wilayat">Wilayat</option>
                    <option value="governorate">Governorate</option>
                  </select>
                  <select
                    value={c.operator}
                    onChange={(e) =>
                      setClauses((prev) =>
                        prev.map((x) =>
                          x.id === c.id ? { ...x, operator: e.target.value as 'equals' | 'not_equals' } : x
                        )
                      )
                    }
                    className="px-2 py-1.5 border border-slate-300 rounded bg-white"
                  >
                    <option value="equals">=</option>
                    <option value="not_equals">≠</option>
                  </select>
                  <input
                    type="text"
                    value={c.value}
                    onChange={(e) =>
                      setClauses((prev) =>
                        prev.map((x) => (x.id === c.id ? { ...x, value: e.target.value } : x))
                      )
                    }
                    className="flex-1 px-2 py-1.5 border border-slate-300 rounded"
                  />
                  <button
                    onClick={() => setClauses((prev) => prev.filter((x) => x.id !== c.id))}
                    className="p-1 text-slate-400 hover:text-red-600"
                    title="Remove condition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              <button
                onClick={() =>
                  setClauses((prev) => [
                    ...prev,
                    { id: `c-${Date.now()}`, field: 'wilayat', operator: 'equals', value: 'Seeb' },
                  ])
                }
                className="text-xs text-[#74158C] font-semibold flex items-center gap-1 hover:underline"
              >
                <Plus className="w-3.5 h-3.5" /> Add Attribute Condition
              </button>
            </div>

            {/* Spatial Filter */}
            <div className="pt-3 border-t border-slate-200 space-y-2 text-xs">
              <div className="font-semibold text-[#172033]">Spatial Relationship</div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={spatialRelation}
                  onChange={(e) => setSpatialRelation(e.target.value as typeof spatialRelation)}
                  className="px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                >
                  <option value="within-distance">Within Distance of Planned Fiber</option>
                  <option value="within-boundary">Within Wilayat Boundary</option>
                  <option value="intersects">Intersects Area (15 km)</option>
                  <option value="none">No Spatial Constraint</option>
                </select>
                {spatialRelation === 'within-distance' ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={50}
                      max={5000}
                      step={50}
                      value={bufferMeters}
                      onChange={(e) => setBufferMeters(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                    />
                    <span className="text-slate-500">m</span>
                  </div>
                ) : (
                  <select
                    value={boundaryWilayat}
                    onChange={(e) => setBoundaryWilayat(e.target.value)}
                    className="px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                  >
                    {WILAYATS.map((w) => (
                      <option key={w.name} value={w.name}>
                        {w.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            <button
              onClick={handleRunQuery}
              className="w-full py-2 bg-[#74158C] hover:bg-[#5f1173] text-white text-xs font-semibold rounded-md flex items-center justify-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5" /> Execute Spatial Query
            </button>
          </div>

          {/* Query History */}
          <div className="bg-white border border-slate-200 rounded-md p-3.5 shadow-panel">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-2">
              <History className="w-3.5 h-3.5" /> Recent Query History
            </div>
            <div className="space-y-1 text-xs text-slate-600">
              {queryHistory.map((q, i) => (
                <div key={i} className="truncate py-1 border-b border-slate-100 last:border-0">
                  {q}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT MAP + RESULTS TABLE */}
        <div className="xl:col-span-7 flex flex-col gap-4">
          <div className="bg-white border border-slate-200 rounded-md shadow-panel overflow-hidden h-[390px]">
            <OmanGisMap
              assets={assets}
              highlightAssetIds={results.map((r) => r.id)}
              bufferCircles={
                spatialRelation === 'within-distance'
                  ? results.map((r) => ({
                      center: getAssetCenter(r),
                      radiusMeters: bufferMeters,
                      color: '#AD008B',
                    }))
                  : []
              }
              flyTo={flyTo}
              showAllZoom={true}
              onSelectAsset={(a) => {
                setSelectedAssetId(a.id);
                navigate(`/gis/map?asset=${a.id}`);
              }}
            />
          </div>

          <div className="bg-white border border-slate-200 rounded-md shadow-panel overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <span className="text-xs font-bold text-[#172033]">
                Query Results ({results.length} features matched)
              </span>
              <span className="text-[11px] text-slate-500">Click row to open in Map / Topology</span>
            </div>
            <div className="max-h-64 overflow-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 sticky top-0">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Asset ID</th>
                    <th className="px-3 py-2 font-semibold">Name</th>
                    <th className="px-3 py-2 font-semibold">Type</th>
                    <th className="px-3 py-2 font-semibold">Wilayat</th>
                    <th className="px-3 py-2 font-semibold">Verification</th>
                    <th className="px-3 py-2 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {results.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                        No GIS assets matched the current criteria. Try broadening the spatial buffer or attributes.
                      </td>
                    </tr>
                  ) : (
                    results.map((r) => (
                      <tr key={r.id} className="hover:bg-purple-50/40">
                        <td className="px-3 py-2 font-mono font-bold text-[#74158C]">{r.id}</td>
                        <td className="px-3 py-2 font-medium text-[#172033]">{r.name}</td>
                        <td className="px-3 py-2 text-slate-600">{r.assetType}</td>
                        <td className="px-3 py-2 text-slate-600">{r.wilayat}</td>
                        <td className="px-3 py-2">
                          <StatusBadge status={r.verificationStatus} />
                        </td>
                        <td className="px-3 py-2 text-right space-x-2">
                          <button
                            onClick={() => setFlyTo({ center: getAssetCenter(r), zoom: 15, key: Date.now() })}
                            className="text-[#009CA6] font-semibold hover:underline"
                          >
                            Zoom
                          </button>
                          <button
                            onClick={() => {
                              setSelectedAssetId(r.id);
                              navigate(`/gis/map?asset=${r.id}`);
                            }}
                            className="text-[#74158C] font-semibold hover:underline"
                          >
                            Inspect
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
