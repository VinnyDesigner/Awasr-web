import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Database,
  Plus,
  CheckCircle2,
  Sliders,
  Eye,
  UploadCloud,
  Edit3,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PageHeader, StatusBadge } from '../../components/ui/EnterpriseUI';
import { OmanGisMap } from '../../components/map/OmanGisMap';
import { GISLayerConfig } from '../../types/gis';

export const LayerManagementPage: React.FC = () => {
  const navigate = useNavigate();
  const { layers, assets, updateLayer, addLayer, pushToast } = useAppStore();

  const [selectedLayerId, setSelectedLayerId] = useState(layers[0]?.id || 'LYR-BB-01');
  const [geodatabase, setGeodatabase] = useState('AWASR_OMAN_ENTERPRISE_GDB (ArcGIS UN v6)');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newLayerName, setNewLayerName] = useState('');
  const [newLayerGroup, setNewLayerGroup] = useState<GISLayerConfig['group']>('Planning Overlays');
  const [newLayerColor, setNewLayerColor] = useState('#AD008B');

  const selectedLayer = layers.find((l) => l.id === selectedLayerId) || layers[0];

  const previewAssets = assets.filter((a) => selectedLayer.assetTypes.includes(a.assetType));

  const handlePublishLayer = () => {
    updateLayer(selectedLayer.id, { publicationStatus: 'Published' });
    pushToast({
      type: 'success',
      title: 'GIS Layer Published (Simulated)',
      message: `${selectedLayer.name} schema and symbology published to Enterprise Portal.`,
    });
  };

  const handleCreateLayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLayerName.trim()) return;
    const id = `LYR-CUS-${layers.length + 1}`;
    addLayer({
      id,
      name: newLayerName.trim(),
      group: newLayerGroup,
      assetTypes: ['Coverage Area'],
      geometryType: 'Polygon',
      visible: true,
      opacity: 0.35,
      minZoom: 6,
      maxZoom: 18,
      color: newLayerColor,
      recordCount: 12,
      dataSource: geodatabase,
      crs: 'EPSG:4326',
      owner: 'GIS Administration',
      lastUpdated: '2026-12-17',
      publicationStatus: 'Draft',
      editableBy: ['GIS Administrator', 'GIS Engineer'],
      fields: [
        { name: 'OBJECTID', type: 'ObjectID', nullable: false },
        { name: 'LAYER_TAG', type: 'String(40)', nullable: false },
      ],
    });
    setSelectedLayerId(id);
    setNewLayerName('');
    setShowCreateModal(false);
    pushToast({ type: 'success', title: 'Custom GIS Layer Created', message: `${id} added to Geodatabase catalogue.` });
  };

  return (
    <div className="p-5 max-w-[1600px] mx-auto space-y-4">
      <PageHeader
        title="Layer & Geodatabase Management"
        subtitle="Configure enterprise feature classes, attribute schemas, domains, symbology, scale visibility, and portal publication."
        badge="ArcGIS Geodatabase"
        actions={
          <>
            <select
              value={geodatabase}
              onChange={(e) => setGeodatabase(e.target.value)}
              className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-md"
            >
              <option>AWASR_OMAN_ENTERPRISE_GDB (ArcGIS UN v6)</option>
              <option>AWASR_PLANNING_SCENARIOS_GDB</option>
              <option>OMAN_NSDI_REFERENCE_GDB</option>
            </select>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-3.5 py-1.5 bg-[#74158C] hover:bg-[#5f1173] text-white text-xs font-semibold rounded-md flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Create GIS Layer
            </button>
          </>
        }
      />

      {/* THREE-PANEL WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Panel 1: Layer Catalogue */}
        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-md shadow-panel flex flex-col max-h-[680px]">
          <div className="px-3.5 py-3 border-b border-slate-200 flex items-center gap-2">
            <Database className="w-4 h-4 text-[#74158C]" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#172033]">
              Feature Classes ({layers.length})
            </span>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {layers.map((lyr) => (
              <button
                key={lyr.id}
                onClick={() => setSelectedLayerId(lyr.id)}
                className={`w-full text-left p-2.5 rounded border transition-colors ${
                  selectedLayer.id === lyr.id
                    ? 'border-[#74158C] bg-purple-50/50'
                    : 'border-transparent hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-bold text-[#74158C]">{lyr.id}</span>
                  <StatusBadge status={lyr.publicationStatus} />
                </div>
                <div className="text-[12.5px] font-semibold text-[#172033] mt-1">{lyr.name}</div>
                <div className="text-[11px] text-slate-500 mt-0.5 flex justify-between">
                  <span>{lyr.geometryType}</span>
                  <span>{lyr.recordCount.toLocaleString()} records</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Panel 2: Layer Configuration Workspace */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-md shadow-panel p-4 space-y-4">
          <div className="flex items-start justify-between border-b border-slate-200 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-[#009CA6]">{selectedLayer.id}</span>
                <StatusBadge status={selectedLayer.publicationStatus} />
              </div>
              <h2 className="text-[17px] font-bold text-[#172033] mt-1">{selectedLayer.name}</h2>
              <p className="text-xs text-slate-500">
                {selectedLayer.dataSource} • {selectedLayer.crs}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => navigate('/gis/editing')}
                className="px-2.5 py-1.5 border border-slate-300 rounded text-xs font-medium hover:bg-slate-50 flex items-center gap-1"
              >
                <Edit3 className="w-3.5 h-3.5" /> Edit Features
              </button>
              <button
                onClick={handlePublishLayer}
                className="px-3 py-1.5 bg-[#009CA6] hover:bg-[#00828b] text-white rounded text-xs font-semibold flex items-center gap-1"
              >
                <UploadCloud className="w-3.5 h-3.5" /> Publish Update
              </button>
            </div>
          </div>

          {/* Metadata & Symbology Controls */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded">
              <span className="text-slate-500 block">Layer Owner</span>
              <span className="font-semibold text-[#172033]">{selectedLayer.owner}</span>
            </div>
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded">
              <span className="text-slate-500 block">Last Updated</span>
              <span className="font-semibold text-[#172033]">{selectedLayer.lastUpdated}</span>
            </div>
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded">
              <label className="text-slate-500 block mb-1">Symbology Primary Color</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={selectedLayer.color}
                  onChange={(e) => updateLayer(selectedLayer.id, { color: e.target.value })}
                  className="w-7 h-6 border border-slate-300 rounded cursor-pointer"
                />
                <span className="font-mono font-semibold">{selectedLayer.color}</span>
              </div>
            </div>
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded">
              <label className="text-slate-500 block mb-1">Scale-Dependent Zoom</label>
              <div className="flex items-center gap-1.5">
                <span>Min z</span>
                <input
                  type="number"
                  min={4}
                  max={16}
                  value={selectedLayer.minZoom}
                  onChange={(e) => updateLayer(selectedLayer.id, { minZoom: Number(e.target.value) })}
                  className="w-12 px-1.5 py-0.5 border border-slate-300 rounded bg-white"
                />
                <span>Max z</span>
                <input
                  type="number"
                  min={10}
                  max={19}
                  value={selectedLayer.maxZoom}
                  onChange={(e) => updateLayer(selectedLayer.id, { maxZoom: Number(e.target.value) })}
                  className="w-12 px-1.5 py-0.5 border border-slate-300 rounded bg-white"
                />
              </div>
            </div>
          </div>

          {/* Editing Permissions */}
          <div className="p-3 border border-slate-200 rounded text-xs">
            <div className="font-semibold text-[#172033] mb-1.5 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-[#74158C]" /> Editing Permissions (RBAC)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {selectedLayer.editableBy.map((role) => (
                <span
                  key={role}
                  className="px-2 py-0.5 rounded bg-purple-50 text-[#74158C] border border-purple-200 font-medium"
                >
                  {role}
                </span>
              ))}
            </div>
          </div>

          {/* Attribute Schema & Domains */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Attribute Schema & Domains
            </h3>
            <div className="border border-slate-200 rounded overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Field Name</th>
                    <th className="px-3 py-2 font-semibold">Type</th>
                    <th className="px-3 py-2 font-semibold">Nullable</th>
                    <th className="px-3 py-2 font-semibold">Coded Domain</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selectedLayer.fields.map((f) => (
                    <tr key={f.name}>
                      <td className="px-3 py-1.5 font-mono font-semibold text-[#172033]">{f.name}</td>
                      <td className="px-3 py-1.5 text-slate-600">{f.type}</td>
                      <td className="px-3 py-1.5 text-slate-600">{f.nullable ? 'Yes' : 'No'}</td>
                      <td className="px-3 py-1.5 text-[#009CA6] font-medium">{f.domain || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Panel 3: Live Layer Preview */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-md shadow-panel flex flex-col overflow-hidden">
          <div className="px-3.5 py-3 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#172033]">
              <Eye className="w-4 h-4 text-[#009CA6]" /> Live Layer Preview
            </div>
            <span className="text-xs text-slate-500">{previewAssets.length} sample features shown</span>
          </div>
          <div className="flex-1 min-h-[420px]">
            <OmanGisMap
              assets={previewAssets}
              showAllZoom={true}
              heightClass="h-full"
              showLegend={false}
            />
          </div>
          <div className="p-3 bg-slate-50 border-t border-slate-200 text-[11.5px] text-slate-600 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Simulated ArcGIS Feature Service preview for <strong>{selectedLayer.name}</strong>.
            </span>
          </div>
        </div>
      </div>

      {/* Create Layer Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-[1200] bg-slate-900/45 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateLayer}
            className="bg-white border border-slate-200 rounded-md max-w-md w-full p-5 shadow-elevated space-y-4"
          >
            <h3 className="text-base font-bold text-[#172033]">Create New Enterprise GIS Layer</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Layer Name</label>
              <input
                type="text"
                required
                value={newLayerName}
                onChange={(e) => setNewLayerName(e.target.value)}
                placeholder="e.g., Muscat 2027 Strategic Priority Zones"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Layer Group</label>
                <select
                  value={newLayerGroup}
                  onChange={(e) => setNewLayerGroup(e.target.value as GISLayerConfig['group'])}
                  className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded"
                >
                  <option>Planning Overlays</option>
                  <option>Fiber Access</option>
                  <option>Physical Infrastructure</option>
                  <option>Administrative</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Symbology Color</label>
                <input
                  type="color"
                  value={newLayerColor}
                  onChange={(e) => setNewLayerColor(e.target.value)}
                  className="w-full h-9 border border-slate-300 rounded"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-3.5 py-1.5 text-xs font-medium border border-slate-300 rounded"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 text-xs font-semibold bg-[#74158C] text-white rounded"
              >
                Create Draft Layer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
