import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ZoomIn,
  ZoomOut,
  Home,
  LocateFixed,
  Maximize2,
  Minimize2,
  Layers,
  MousePointer,
  Info,
  MapPin,
  Spline,
  Pentagon,
  Ruler,
  SquareDot,
  Search,
  Bookmark,
  XCircle,
  Download,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Box,
  Map as MapIcon,
  Eye,
  EyeOff,
} from 'lucide-react';
import { OmanGisMap, BasemapId, MapInteractionMode, GisMapHandle } from '../../components/map/OmanGisMap';
import { useAppStore } from '../../store/useAppStore';
import { AssetDetailPanel, StatusBadge } from '../../components/ui/EnterpriseUI';
import { getAssetCenter, exportToCSV, getArcGISServiceStatus } from '../../services/arcgisAdapter';
import { OMAN_CENTER, OMAN_DEFAULT_ZOOM, MUSCAT_METRO_CENTER } from '../../data/omanGeography';

const SAVED_VIEWS = [
  { name: 'Sultanate of Oman (Full)', center: OMAN_CENTER, zoom: OMAN_DEFAULT_ZOOM },
  { name: 'Muscat Metro Core', center: MUSCAT_METRO_CENTER, zoom: 11 },
  { name: 'Seeb Al Hail / Al Khoud', center: [23.635, 58.198] as [number, number], zoom: 13 },
  { name: 'Sohar Port & Industrial', center: [24.355, 56.725] as [number, number], zoom: 12 },
  { name: 'Salalah Dhofar Core', center: [17.03, 54.11] as [number, number], zoom: 12 },
  { name: 'Duqm SEZ', center: [19.6642, 57.7042] as [number, number], zoom: 12 },
];

export const UnifiedMapPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const mapRef = useRef<GisMapHandle | null>(null);
  const workspaceRef = useRef<HTMLDivElement | null>(null);

  const {
    assets,
    layers,
    toggleLayerVisibility,
    setLayerOpacity,
    selectedAssetId,
    setSelectedAssetId,
    setLastWorkspace,
    pushToast,
  } = useAppStore();

  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [tableOpen, setTableOpen] = useState(false);
  const [layerFilter, setLayerFilter] = useState('');
  const [basemap, setBasemap] = useState<BasemapId>('light');
  const [basemapMenu, setBasemapMenu] = useState(false);
  const [view3D, setView3D] = useState(false);
  const [mode, setMode] = useState<MapInteractionMode>('pan');
  const [flyTo, setFlyTo] = useState<{ center: [number, number]; zoom: number; key: number } | null>(
    null
  );
  const [tableSearch, setTableSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [bookmarks, setBookmarks] = useState(SAVED_VIEWS);
  const [fullscreen, setFullscreen] = useState(false);
  const [drawnAnnotations, setDrawnAnnotations] = useState<{ label: string; coords: [number, number][] }[]>([]);

  const arcStatus = useMemo(() => getArcGISServiceStatus(), []);

  useEffect(() => {
    setLastWorkspace('Unified GIS Map Viewer', '/gis/map');
    const qAsset = searchParams.get('asset');
    if (qAsset) {
      const found = assets.find((a) => a.id === qAsset);
      if (found) {
        setSelectedAssetId(found.id);
        setRightOpen(true);
        setFlyTo({ center: getAssetCenter(found), zoom: 14, key: Date.now() });
      }
    }
  }, [searchParams]);

  const selectedAsset = useMemo(
    () => assets.find((a) => a.id === selectedAssetId) || assets[0],
    [assets, selectedAssetId]
  );

  const groupedLayers = useMemo(() => {
    const groups: Record<string, typeof layers> = {};
    layers
      .filter((l) => l.name.toLowerCase().includes(layerFilter.toLowerCase()))
      .forEach((l) => {
        if (!groups[l.group]) groups[l.group] = [];
        groups[l.group].push(l);
      });
    return groups;
  }, [layers, layerFilter]);

  const filteredTableAssets = useMemo(() => {
    return assets.filter((a) => {
      const matchText =
        !tableSearch.trim() ||
        a.id.toLowerCase().includes(tableSearch.toLowerCase()) ||
        a.name.toLowerCase().includes(tableSearch.toLowerCase()) ||
        a.wilayat.toLowerCase().includes(tableSearch.toLowerCase());
      const matchStatus = statusFilter === 'All' || a.verificationStatus === statusFilter;
      return matchText && matchStatus;
    });
  }, [assets, tableSearch, statusFilter]);

  const handleBookmarkCurrent = () => {
    if (!mapRef.current) return;
    const c = mapRef.current.getCenter();
    const z = mapRef.current.getZoom();
    const name = `View (${c[0].toFixed(2)}, ${c[1].toFixed(2)}) z${z}`;
    setBookmarks((b) => [...b, { name, center: c, zoom: z }]);
    pushToast({ type: 'success', title: 'Map View Bookmarked', message: name });
  };

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement && workspaceRef.current) {
      workspaceRef.current.requestFullscreen?.().catch(() => {});
      setFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setFullscreen(false);
    }
  };

  return (
    <div ref={workspaceRef} className="h-[calc(100vh-56px)] flex flex-col bg-[#F5F7FB] overflow-hidden">
      {/* TOP GIS MAP TOOLBAR */}
      <div className="bg-white/75 backdrop-blur-xl border-b border-white/85 px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex flex-wrap items-center gap-1">
          <button
            onClick={() => setLeftOpen((o) => !o)}
            className={`px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1.5 border ${
              leftOpen ? 'bg-purple-50 border-[#74158C]/30 text-[#74158C]' : 'border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> Layers
          </button>

          <div className="h-5 w-px bg-slate-200 mx-1" />

          {/* Navigation Tools */}
          <button
            onClick={() => mapRef.current?.zoomIn()}
            className="p-1.5 rounded hover:bg-slate-100 text-slate-700"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => mapRef.current?.zoomOut()}
            className="p-1.5 rounded hover:bg-slate-100 text-slate-700"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={() => setFlyTo({ center: OMAN_CENTER, zoom: OMAN_DEFAULT_ZOOM, key: Date.now() })}
            className="p-1.5 rounded hover:bg-slate-100 text-slate-700"
            title="Home Extent (Oman)"
          >
            <Home className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              setFlyTo({ center: [23.6312, 58.2045], zoom: 14, key: Date.now() });
              pushToast({ type: 'info', title: 'Located Seeb Core Cluster', message: 'Centered on FDH-SEE-024' });
            }}
            className="p-1.5 rounded hover:bg-slate-100 text-slate-700"
            title="Locate Active Field Cluster"
          >
            <LocateFixed className="w-4 h-4" />
          </button>

          <div className="h-5 w-px bg-slate-200 mx-1" />

          {/* Interaction Modes */}
          {[
            { id: 'pan' as const, icon: <MousePointer className="w-3.5 h-3.5" />, label: 'Pan / Select' },
            { id: 'identify' as const, icon: <Info className="w-3.5 h-3.5" />, label: 'Identify' },
            { id: 'draw-point' as const, icon: <MapPin className="w-3.5 h-3.5" />, label: 'Point' },
            { id: 'draw-line' as const, icon: <Spline className="w-3.5 h-3.5" />, label: 'Line' },
            { id: 'draw-polygon' as const, icon: <Pentagon className="w-3.5 h-3.5" />, label: 'Polygon' },
            { id: 'measure-distance' as const, icon: <Ruler className="w-3.5 h-3.5" />, label: 'Distance' },
            { id: 'measure-area' as const, icon: <SquareDot className="w-3.5 h-3.5" />, label: 'Area' },
          ].map((tool) => (
            <button
              key={tool.id}
              onClick={() => setMode(tool.id)}
              className={`px-2 py-1 rounded text-[11.5px] font-medium flex items-center gap-1 transition-colors ${
                mode === tool.id
                  ? 'bg-[#74158C] text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
              title={tool.label}
            >
              {tool.icon}
              <span className="hidden lg:inline">{tool.label}</span>
            </button>
          ))}

          <div className="h-5 w-px bg-slate-200 mx-1" />

          <button
            onClick={() => navigate('/gis/query')}
            className="px-2 py-1 rounded text-[11.5px] font-medium text-slate-700 hover:bg-slate-100 flex items-center gap-1"
            title="Open Spatial Query Builder"
          >
            <Search className="w-3.5 h-3.5 text-[#009CA6]" />
            <span className="hidden xl:inline">Spatial Query</span>
          </button>
          <button
            onClick={handleBookmarkCurrent}
            className="p-1.5 rounded hover:bg-slate-100 text-slate-700"
            title="Bookmark Current Location"
          >
            <Bookmark className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              setSelectedAssetId(null);
              setDrawnAnnotations([]);
              setMode('pan');
            }}
            className="p-1.5 rounded hover:bg-slate-100 text-slate-700"
            title="Clear Selection"
          >
            <XCircle className="w-4 h-4" />
          </button>
        </div>

        {/* Right Toolbar: Basemap, 2D/3D, Export, Fullscreen */}
        <div className="flex items-center gap-1.5">
          <div className="relative">
            <button
              onClick={() => setBasemapMenu((b) => !b)}
              className="px-2.5 py-1 border border-slate-200 rounded text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-1.5"
            >
              <MapIcon className="w-3.5 h-3.5 text-[#009CA6]" />
              Basemap: <span className="capitalize font-semibold">{basemap}</span>
            </button>
            {basemapMenu && (
              <div className="absolute right-0 top-full mt-1 bg-white border border-slate-200 rounded-md shadow-elevated z-[600] w-44 p-1 text-xs">
                {([
                  ['light', 'Esri Light Gray Canvas'],
                  ['street', 'Esri World Street Map'],
                  ['satellite', 'Esri World Imagery'],
                  ['terrain', 'Esri World Topographic'],
                ] as [BasemapId, string][]).map(([id, label]) => (
                  <button
                    key={id}
                    onClick={() => {
                      setBasemap(id);
                      setBasemapMenu(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded ${
                      basemap === id ? 'bg-purple-50 text-[#74158C] font-semibold' : 'hover:bg-slate-50'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => {
              setView3D((v) => !v);
              pushToast({
                type: 'info',
                title: !view3D ? 'ArcGIS 3D SceneView Enabled' : 'Returned to ArcGIS 2D MapView',
                message: 'Switched native Esri ArcGIS Maps SDK view engine.',
              });
            }}
            className={`px-2.5 py-1 border rounded text-xs font-medium flex items-center gap-1 ${
              view3D
                ? 'bg-[#161C30] text-white border-[#161C30]'
                : 'border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
            title="Toggle ArcGIS 2D MapView / 3D SceneView"
          >
            <Box className="w-3.5 h-3.5" /> {view3D ? '3D Scene' : '2D Map'}
          </button>

          <button
            onClick={() => {
              exportToCSV(
                'awasr_gis_map_export.csv',
                filteredTableAssets.map((a) => ({
                  ID: a.id,
                  Name: a.name,
                  Type: a.assetType,
                  Governorate: a.governorate,
                  Wilayat: a.wilayat,
                  Status: a.operationalStatus,
                  Verification: a.verificationStatus,
                }))
              );
              pushToast({ type: 'success', title: 'Exported GIS Feature Table (CSV)' });
            }}
            className="px-2.5 py-1 border border-slate-200 rounded text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-1"
          >
            <Download className="w-3.5 h-3.5" /> Export
          </button>

          <button
            onClick={handleToggleFullscreen}
            className="p-1.5 border border-slate-200 rounded text-slate-700 hover:bg-slate-50"
            title="Toggle Fullscreen"
          >
            {fullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={() => setRightOpen((o) => !o)}
            className={`px-2 py-1 rounded text-xs font-medium border flex items-center gap-1 ${
              rightOpen ? 'bg-purple-50 border-[#74158C]/30 text-[#74158C]' : 'border-slate-200 text-slate-700'
            }`}
          >
            Inspector {rightOpen ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* MAIN MAP WORKSPACE BODY */}
      <div className="flex-1 flex min-h-0 relative">
        {/* LEFT COLLAPSIBLE PANEL: Layer Tree & Saved Views */}
        {leftOpen && (
          <div className="w-72 bg-white border-r border-slate-200 flex flex-col shrink-0 z-10">
            <div className="p-3 border-b border-slate-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#172033]">
                  Layer Control & Views
                </span>
                <span className="text-[10.5px] px-1.5 py-0.5 rounded bg-teal-50 text-[#009CA6] font-medium">
                  {layers.filter((l) => l.visible).length}/{layers.length} active
                </span>
              </div>
              <input
                type="text"
                value={layerFilter}
                onChange={(e) => setLayerFilter(e.target.value)}
                placeholder="Filter GIS layers..."
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded bg-slate-50 focus:bg-white focus:outline-none focus:border-[#74158C]"
              />
            </div>

            <div className="flex-1 overflow-y-auto p-2.5 space-y-3">
              {Object.entries(groupedLayers).map(([group, groupLayers]) => (
                <div key={group}>
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 px-1 mb-1">
                    {group}
                  </div>
                  <div className="space-y-1.5">
                    {groupLayers.map((lyr) => (
                      <div key={lyr.id} className="p-2 rounded border border-slate-200 bg-slate-50/50 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <button
                            onClick={() => toggleLayerVisibility(lyr.id)}
                            className="flex items-center gap-2 text-left min-w-0 flex-1"
                          >
                            {lyr.visible ? (
                              <Eye className="w-3.5 h-3.5 text-[#74158C] shrink-0" />
                            ) : (
                              <EyeOff className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            )}
                            <span
                              className="w-2.5 h-2.5 rounded-sm shrink-0"
                              style={{ backgroundColor: lyr.color }}
                            />
                            <span className={`truncate font-medium ${lyr.visible ? 'text-[#172033]' : 'text-slate-400'}`}>
                              {lyr.name}
                            </span>
                          </button>
                          <span className="text-[10px] font-mono text-slate-400">{lyr.recordCount}</span>
                        </div>
                        {lyr.visible && (
                          <div className="mt-1.5 flex items-center gap-2 pl-5">
                            <span className="text-[10px] text-slate-400">Opacity</span>
                            <input
                              type="range"
                              min={0.1}
                              max={1}
                              step={0.05}
                              value={lyr.opacity}
                              onChange={(e) => setLayerOpacity(lyr.id, Number(e.target.value))}
                              className="flex-1 h-1 accent-[#74158C]"
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {/* Saved Map Views */}
              <div className="pt-2 border-t border-slate-200">
                <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 px-1 mb-1.5">
                  Saved Map Views
                </div>
                <div className="space-y-1">
                  {bookmarks.map((b) => (
                    <button
                      key={b.name}
                      onClick={() => setFlyTo({ center: b.center, zoom: b.zoom, key: Date.now() })}
                      className="w-full text-left px-2.5 py-1.5 rounded text-xs text-slate-700 hover:bg-purple-50 hover:text-[#74158C] flex items-center justify-between"
                    >
                      <span className="truncate">{b.name}</span>
                      <span className="text-[10px] text-slate-400">z{b.zoom}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-2.5 border-t border-slate-200 bg-slate-50 text-[10.5px] text-slate-500">
              Engine: <span className="font-semibold text-[#172033]">{arcStatus.mode}</span>
            </div>
          </div>
        )}

        {/* CENTER MAP CANVAS (~75% workspace) */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 relative min-h-0">
            <OmanGisMap
              assets={assets}
              layers={layers}
              selectedAssetId={selectedAsset?.id}
              basemap={basemap}
              view3D={view3D}
              interactionMode={mode}
              flyTo={flyTo}
              mapRefOut={mapRef}
              customPolylines={drawnAnnotations
                .filter((d) => d.coords.length >= 2)
                .map((d, i) => ({
                  id: `draw-${i}`,
                  label: d.label,
                  path: d.coords,
                  color: '#AD008B',
                  weight: 3,
                  dashed: true,
                }))}
              onSelectAsset={(asset) => {
                setSelectedAssetId(asset.id);
                setRightOpen(true);
              }}
              onDrawComplete={(kind, coords, val) => {
                const label =
                  kind === 'point'
                    ? `Marked Point (${coords[0][0]}, ${coords[0][1]})`
                    : kind === 'line' || kind === 'measure-distance'
                    ? `Measured Line: ${val} km`
                    : `Measured Area: ${val} km²`;
                setDrawnAnnotations((prev) => [...prev, { label, coords }]);
                pushToast({ type: 'success', title: 'Map Geometry Captured', message: label });
              }}
            />
          </div>

          {/* BOTTOM EXPANDABLE ATTRIBUTE TABLE */}
          <div className="bg-white border-t border-slate-200 shrink-0">
            <div className="px-3 py-1.5 flex items-center justify-between bg-slate-50 border-b border-slate-200">
              <button
                onClick={() => setTableOpen((t) => !t)}
                className="flex items-center gap-2 text-xs font-bold text-[#172033]"
              >
                {tableOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                Attribute Table ({filteredTableAssets.length} records)
                {selectedAsset && (
                  <span className="font-mono text-[11px] font-semibold text-[#74158C] bg-purple-50 px-1.5 py-0.5 rounded">
                    Selected: {selectedAsset.id}
                  </span>
                )}
              </button>
              <div className="flex items-center gap-2">
                {tableOpen && (
                  <>
                    <input
                      type="text"
                      value={tableSearch}
                      onChange={(e) => setTableSearch(e.target.value)}
                      placeholder="Filter rows..."
                      className="px-2 py-0.5 text-xs border border-slate-300 rounded bg-white"
                    />
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="px-2 py-0.5 text-xs border border-slate-300 rounded bg-white"
                    >
                      <option value="All">All Verification</option>
                      <option value="Verified">Verified</option>
                      <option value="Unverified">Unverified</option>
                      <option value="Pending QA">Pending QA</option>
                    </select>
                  </>
                )}
                <button
                  onClick={() =>
                    exportToCSV(
                      'awasr_selected_attributes.csv',
                      filteredTableAssets.map((a) => ({
                        AssetID: a.id,
                        Name: a.name,
                        Type: a.assetType,
                        Governorate: a.governorate,
                        Wilayat: a.wilayat,
                        Status: a.operationalStatus,
                        Verification: a.verificationStatus,
                      }))
                    )
                  }
                  className="text-xs text-[#74158C] font-medium hover:underline"
                >
                  Export CSV
                </button>
              </div>
            </div>

            {tableOpen && (
              <div className="h-48 overflow-auto">
                <table className="w-full text-left text-[12px] border-collapse">
                  <thead className="bg-slate-50 sticky top-0 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="px-3 py-2 font-semibold">Asset ID</th>
                      <th className="px-3 py-2 font-semibold">Asset Name</th>
                      <th className="px-3 py-2 font-semibold">Type</th>
                      <th className="px-3 py-2 font-semibold">Governorate / Wilayat</th>
                      <th className="px-3 py-2 font-semibold">Operational</th>
                      <th className="px-3 py-2 font-semibold">Verification</th>
                      <th className="px-3 py-2 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredTableAssets.map((a) => (
                      <tr
                        key={a.id}
                        onClick={() => {
                          setSelectedAssetId(a.id);
                          setRightOpen(true);
                          setFlyTo({ center: getAssetCenter(a), zoom: 14, key: Date.now() });
                        }}
                        className={`cursor-pointer hover:bg-purple-50/40 ${
                          selectedAsset?.id === a.id ? 'bg-purple-50/70' : ''
                        }`}
                      >
                        <td className="px-3 py-1.5 font-mono font-semibold text-[#74158C]">{a.id}</td>
                        <td className="px-3 py-1.5 font-medium text-[#172033]">{a.name}</td>
                        <td className="px-3 py-1.5 text-slate-600">{a.assetType}</td>
                        <td className="px-3 py-1.5 text-slate-600">
                          {a.wilayat}, {a.governorate}
                        </td>
                        <td className="px-3 py-1.5">
                          <StatusBadge status={a.operationalStatus} />
                        </td>
                        <td className="px-3 py-1.5">
                          <StatusBadge status={a.verificationStatus} />
                        </td>
                        <td className="px-3 py-1.5 text-right">
                          <button className="text-[#009CA6] font-semibold hover:underline">Zoom to</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT CONTEXTUAL ASSET PANEL */}
        {rightOpen && selectedAsset && (
          <div className="w-80 border-l border-slate-200 bg-white shrink-0 z-10 flex flex-col">
            <AssetDetailPanel
              asset={selectedAsset}
              allAssets={assets}
              onSelectAsset={(id) => {
                const target = assets.find((a) => a.id === id);
                setSelectedAssetId(id);
                if (target) setFlyTo({ center: getAssetCenter(target), zoom: 14, key: Date.now() });
              }}
              onOpenTrace={(id) => navigate(`/network/tracing?start=${id}`)}
              onOpenTopology={(id) => navigate(`/network/topology?asset=${id}`)}
              onClose={() => setRightOpen(false)}
            />
          </div>
        )}
      </div>
    </div>
  );
};
