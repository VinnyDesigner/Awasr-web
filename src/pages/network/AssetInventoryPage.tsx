import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, ArrowUpDown, SlidersHorizontal, Search } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PageHeader, StatusBadge, AssetDetailPanel } from '../../components/ui/EnterpriseUI';
import { OmanGisMap } from '../../components/map/OmanGisMap';
import { exportToCSV, getAssetCenter } from '../../services/arcgisAdapter';
import { AssetCategory } from '../../types/gis';

const CATEGORY_TABS: { id: 'all' | AssetCategory; label: string }[] = [
  { id: 'all', label: 'All Assets' },
  { id: 'fiber_access', label: 'Fiber Access' },
  { id: 'physical_infra', label: 'Physical Infra' },
  { id: 'transport', label: 'Transport' },
  { id: 'buildings', label: 'Buildings & Facilities' },
  { id: 'administrative', label: 'Coverage & Admin' },
];

export const AssetInventoryPage: React.FC = () => {
  const navigate = useNavigate();
  const { assets, selectedGovernorate, selectedAssetId, setSelectedAssetId, pushToast } = useAppStore();

  const [tab, setTab] = useState<'all' | AssetCategory>('all');
  const [search, setSearch] = useState('');
  const [verifFilter, setVerifFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'id' | 'assetType' | 'wilayat' | 'lastInspectionDate'>('id');
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showCols, setShowCols] = useState({
    parent: true,
    capacity: true,
    project: true,
    inspection: true,
  });
  const [flyTo, setFlyTo] = useState<{ center: [number, number]; zoom: number; key: number } | null>(null);

  const pageSize = 8;

  const filtered = useMemo(() => {
    return assets
      .filter((a) => {
        if (tab !== 'all' && a.category !== tab) return false;
        if (selectedGovernorate !== 'All' && a.governorate !== selectedGovernorate) return false;
        if (verifFilter !== 'All' && a.verificationStatus !== verifFilter) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          return (
            a.id.toLowerCase().includes(q) ||
            a.name.toLowerCase().includes(q) ||
            a.wilayat.toLowerCase().includes(q) ||
            a.associatedProjectId.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        const av = String(a[sortBy] || '');
        const bv = String(b[sortBy] || '');
        return sortAsc ? av.localeCompare(bv) : bv.localeCompare(av);
      });
  }, [assets, tab, selectedGovernorate, verifFilter, search, sortBy, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);
  const activeAsset = assets.find((a) => a.id === selectedAssetId) || paged[0] || assets[0];

  const handleSort = (col: typeof sortBy) => {
    if (sortBy === col) setSortAsc((s) => !s);
    else {
      setSortBy(col);
      setSortAsc(true);
    }
  };

  return (
    <div className="p-5 max-w-[1600px] mx-auto space-y-4">
      <PageHeader
        title="Network Asset Inventory"
        subtitle="Synchronized map and tabular inventory across all telecom GIS asset categories, capacities, parent hierarchies, and projects."
        badge="Master Asset Register"
        actions={
          <button
            onClick={() => {
              exportToCSV(
                'awasr_network_asset_inventory.csv',
                filtered.map((a) => ({
                  AssetID: a.id,
                  Name: a.name,
                  Type: a.assetType,
                  Governorate: a.governorate,
                  Wilayat: a.wilayat,
                  Parent: a.parentAssetId || '',
                  Project: a.associatedProjectId,
                  UsedCapacity: a.usedCapacity ?? '',
                  TotalCapacity: a.totalCapacity ?? '',
                  Verification: a.verificationStatus,
                  LastInspection: a.lastInspectionDate,
                }))
              );
              pushToast({ type: 'success', title: 'Inventory Exported (CSV)', message: `${filtered.length} asset records exported.` });
            }}
            className="px-3.5 py-1.5 bg-[#74158C] hover:bg-[#5f1173] text-white rounded text-xs font-semibold flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Export Filtered ({filtered.length})
          </button>
        }
      />

      {/* Category Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-md p-2 shadow-panel">
        <div className="flex flex-wrap gap-1">
          {CATEGORY_TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setTab(t.id);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                tab === t.id ? 'bg-[#74158C] text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search ID, name, project..."
              className="pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded w-52"
            />
          </div>
          <select
            value={verifFilter}
            onChange={(e) => {
              setVerifFilter(e.target.value);
              setPage(1);
            }}
            className="px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
          >
            <option value="All">All Verification</option>
            <option value="Verified">Verified</option>
            <option value="Unverified">Unverified</option>
            <option value="Pending QA">Pending QA</option>
            <option value="Needs Correction">Needs Correction</option>
          </select>
        </div>
      </div>

      {/* Synchronized Map + Table Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-4 bg-white border border-slate-200 rounded-md shadow-panel overflow-hidden h-[460px]">
          <OmanGisMap
            assets={filtered}
            selectedAssetId={activeAsset?.id}
            flyTo={flyTo}
            showAllZoom={true}
            onSelectAsset={(a) => {
              setSelectedAssetId(a.id);
              setDrawerOpen(true);
            }}
          />
        </div>

        <div className="xl:col-span-8 bg-white border border-slate-200 rounded-md shadow-panel flex flex-col overflow-hidden">
          {/* Column customization strip */}
          <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#172033]">
              Showing {paged.length} of {filtered.length} assets
            </span>
            <div className="flex items-center gap-3 text-slate-600">
              <span className="flex items-center gap-1 font-medium">
                <SlidersHorizontal className="w-3.5 h-3.5" /> Columns:
              </span>
              {(
                [
                  ['parent', 'Parent'],
                  ['capacity', 'Capacity'],
                  ['project', 'Project'],
                  ['inspection', 'Inspected'],
                ] as const
              ).map(([k, label]) => (
                <label key={k} className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showCols[k]}
                    onChange={(e) => setShowCols((c) => ({ ...c, [k]: e.target.checked }))}
                    className="accent-[#74158C]"
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-3 py-2.5 font-semibold cursor-pointer" onClick={() => handleSort('id')}>
                    <span className="inline-flex items-center gap-1">
                      Asset ID <ArrowUpDown className="w-3 h-3" />
                    </span>
                  </th>
                  <th className="px-3 py-2.5 font-semibold">Name</th>
                  <th className="px-3 py-2.5 font-semibold cursor-pointer" onClick={() => handleSort('assetType')}>
                    <span className="inline-flex items-center gap-1">
                      Type <ArrowUpDown className="w-3 h-3" />
                    </span>
                  </th>
                  <th className="px-3 py-2.5 font-semibold cursor-pointer" onClick={() => handleSort('wilayat')}>
                    Location
                  </th>
                  {showCols.parent && <th className="px-3 py-2.5 font-semibold">Parent</th>}
                  {showCols.capacity && <th className="px-3 py-2.5 font-semibold">Capacity</th>}
                  {showCols.project && <th className="px-3 py-2.5 font-semibold">Project</th>}
                  {showCols.inspection && <th className="px-3 py-2.5 font-semibold">Last Inspect</th>}
                  <th className="px-3 py-2.5 font-semibold">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paged.map((a) => (
                  <tr
                    key={a.id}
                    onClick={() => {
                      setSelectedAssetId(a.id);
                      setDrawerOpen(true);
                      setFlyTo({ center: getAssetCenter(a), zoom: 14, key: Date.now() });
                    }}
                    className={`cursor-pointer hover:bg-purple-50/40 ${
                      activeAsset?.id === a.id ? 'bg-purple-50/70' : ''
                    }`}
                  >
                    <td className="px-3 py-2 font-mono font-bold text-[#74158C]">{a.id}</td>
                    <td className="px-3 py-2 font-medium text-[#172033] max-w-[180px] truncate">{a.name}</td>
                    <td className="px-3 py-2 text-slate-600">{a.assetType}</td>
                    <td className="px-3 py-2 text-slate-600">
                      {a.wilayat}, {a.governorate}
                    </td>
                    {showCols.parent && (
                      <td className="px-3 py-2 font-mono text-[11px] text-slate-500">
                        {a.parentAssetId || '—'}
                      </td>
                    )}
                    {showCols.capacity && (
                      <td className="px-3 py-2 font-mono text-[11px]">
                        {a.totalCapacity ? `${a.usedCapacity}/${a.totalCapacity} ${a.capacityUnit}` : '—'}
                      </td>
                    )}
                    {showCols.project && (
                      <td className="px-3 py-2 font-mono text-[11px] text-[#009CA6]">
                        {a.associatedProjectId}
                      </td>
                    )}
                    {showCols.inspection && <td className="px-3 py-2 text-slate-500">{a.lastInspectionDate}</td>}
                    <td className="px-3 py-2">
                      <StatusBadge status={a.verificationStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-4 py-2.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
            <span className="text-slate-500">
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-1.5">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-2.5 py-1 border border-slate-300 bg-white rounded disabled:opacity-40"
              >
                Previous
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-2.5 py-1 border border-slate-300 bg-white rounded disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Asset Detail Drawer */}
      {drawerOpen && activeAsset && (
        <div className="fixed inset-0 z-[1100] bg-slate-900/40 flex justify-end">
          <div className="w-full max-w-md h-full shadow-elevated border-l border-slate-200 bg-white">
            <AssetDetailPanel
              asset={activeAsset}
              allAssets={assets}
              onSelectAsset={(id) => setSelectedAssetId(id)}
              onOpenTrace={(id) => {
                setDrawerOpen(false);
                navigate(`/network/tracing?start=${id}`);
              }}
              onOpenTopology={(id) => {
                setDrawerOpen(false);
                navigate(`/network/topology?asset=${id}`);
              }}
              onClose={() => setDrawerOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};
