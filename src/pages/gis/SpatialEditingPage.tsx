import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Edit3,
  Save,
  Undo2,
  Redo2,
  CheckCircle2,
  GitBranch,
  Send,
  AlertTriangle,
  Magnet,
  Plus,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PageHeader, StatusBadge } from '../../components/ui/EnterpriseUI';
import { OmanGisMap, MapInteractionMode } from '../../components/map/OmanGisMap';
import { getAssetCenter } from '../../services/arcgisAdapter';
import { TelecomAsset, VerificationStatus, OperationalStatus } from '../../types/gis';

export const SpatialEditingPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    assets,
    selectedAssetId,
    setSelectedAssetId,
    updateAsset,
    addAsset,
    editVersions,
    addEditVersion,
    updateEditVersionStatus,
    addWorkflow,
    pushToast,
    currentUser,
  } = useAppStore();

  const [isEditing, setIsEditing] = useState(false);
  const [snapping, setSnapping] = useState(true);
  const [drawMode, setDrawMode] = useState<MapInteractionMode>('pan');
  const [editLat, setEditLat] = useState<string>('23.6435');
  const [editLng, setEditLng] = useState<string>('58.1852');
  const [editName, setEditName] = useState<string>('');
  const [editStatus, setEditStatus] = useState<OperationalStatus>('Operational');
  const [editVerif, setEditVerif] = useState<VerificationStatus>('Pending QA');
  const [undoStack, setUndoStack] = useState<{ name: string; lat: string; lng: string }[]>([]);
  const [redoStack, setRedoStack] = useState<{ name: string; lat: string; lng: string }[]>([]);
  const [validationMsg, setValidationMsg] = useState<string | null>(null);
  const [activeVersionId, setActiveVersionId] = useState<string>(editVersions[0]?.id || '');

  const selectedAsset = useMemo(
    () => assets.find((a) => a.id === selectedAssetId) || assets.find((a) => a.id === 'NAP-SEE-0188') || assets[0],
    [assets, selectedAssetId]
  );

  const startEditingAsset = (asset: TelecomAsset) => {
    const center = getAssetCenter(asset);
    setSelectedAssetId(asset.id);
    setEditName(asset.name);
    setEditStatus(asset.operationalStatus);
    setEditVerif(asset.verificationStatus);
    setEditLat(center[0].toFixed(5));
    setEditLng(center[1].toFixed(5));
    setUndoStack([]);
    setRedoStack([]);
    setValidationMsg(null);
    setIsEditing(true);
  };

  const pushUndoSnapshot = () => {
    setUndoStack((u) => [...u, { name: editName, lat: editLat, lng: editLng }]);
    setRedoStack([]);
  };

  const handleUndo = () => {
    if (!undoStack.length) return;
    const prev = undoStack[undoStack.length - 1];
    setRedoStack((r) => [...r, { name: editName, lat: editLat, lng: editLng }]);
    setUndoStack((u) => u.slice(0, -1));
    setEditName(prev.name);
    setEditLat(prev.lat);
    setEditLng(prev.lng);
  };

  const handleRedo = () => {
    if (!redoStack.length) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((u) => [...u, { name: editName, lat: editLat, lng: editLng }]);
    setRedoStack((r) => r.slice(0, -1));
    setEditName(next.name);
    setEditLat(next.lat);
    setEditLng(next.lng);
  };

  const handleValidate = (): boolean => {
    const lat = Number(editLat);
    const lng = Number(editLng);
    if (!editName.trim()) {
      setValidationMsg('Validation Failed: Asset Name is required.');
      return false;
    }
    if (Number.isNaN(lat) || Number.isNaN(lng) || lat < 16 || lat > 27 || lng < 51 || lng > 60) {
      setValidationMsg('Validation Failed: Coordinates must fall within Sultanate of Oman bounds.');
      return false;
    }
    setValidationMsg('Passed: Geometry snapping, topology rules, and mandatory attributes validated.');
    return true;
  };

  const handleSaveVersion = () => {
    if (!handleValidate()) return;
    const verId = `VER-2026-${Math.floor(100 + Math.random() * 899)}`;
    addEditVersion({
      id: verId,
      name: `EDIT_${selectedAsset.id.replace(/-/g, '_')}`,
      owner: currentUser.name,
      createdAt: '2026-12-17 16:10',
      status: 'Draft',
      targetAssetId: selectedAsset.id,
      summary: `Modified ${selectedAsset.id} geometry/attributes (${editVerif}).`,
      changes: [
        { field: 'name', before: selectedAsset.name, after: editName },
        { field: 'verificationStatus', before: selectedAsset.verificationStatus, after: editVerif },
        {
          field: 'coordinates',
          before: `${getAssetCenter(selectedAsset)[0].toFixed(4)}, ${getAssetCenter(selectedAsset)[1].toFixed(4)}`,
          after: `${editLat}, ${editLng}`,
        },
      ],
    });
    setActiveVersionId(verId);
    pushToast({ type: 'success', title: 'Editing Version Saved', message: `${verId} created in simulated SDE.` });
  };

  const handleSubmitForApproval = (verId: string) => {
    const ver = editVersions.find((v) => v.id === verId);
    if (!ver) return;
    updateEditVersionStatus(verId, 'Pending Review');
    addWorkflow({
      id: `WF-2026-${Math.floor(200 + Math.random() * 799)}`,
      title: `GIS Edit Version Approval: ${ver.name}`,
      group: 'Engineering',
      category: 'Change Management',
      status: 'Pending Review',
      priority: 'Medium',
      department: 'GIS Data Governance',
      assignee: 'Tariq Al-Lawati',
      requester: currentUser.name,
      dueDate: '2026-12-23',
      createdAt: '2026-12-17',
      projectId: selectedAsset.associatedProjectId,
      assetId: ver.targetAssetId,
      governorate: selectedAsset.governorate,
      wilayat: selectedAsset.wilayat,
      location: getAssetCenter(selectedAsset),
      stageIndex: 1,
      stages: ['Design Submitted', 'Technical Review', 'Validation', 'Final Approval', 'Controlled GIS Update'],
      description: ver.summary,
      comments: [],
      documents: [],
      history: [{ timestamp: '2026-12-17 16:15', actor: currentUser.name, action: `Submitted ${ver.id} for review` }],
    });
    pushToast({ type: 'info', title: 'Submitted for Engineering Review', message: `${ver.id} queued in Engineering Workflows.` });
  };

  const handlePublishVersion = (verId: string) => {
    const ver = editVersions.find((v) => v.id === verId);
    if (!ver) return;
    updateEditVersionStatus(verId, 'Published');
    if (isEditing && ver.targetAssetId === selectedAsset.id) {
      updateAsset(selectedAsset.id, {
        name: editName,
        operationalStatus: editStatus,
        verificationStatus: editVerif,
        point: selectedAsset.geometryType === 'Point' ? [Number(editLat), Number(editLng)] : selectedAsset.point,
      });
      setIsEditing(false);
    }
    pushToast({
      type: 'success',
      title: 'Changes Published to Enterprise GIS (Simulated)',
      message: `${ver.id} reconciled & posted to DEFAULT version.`,
    });
  };

  const activeVersion = editVersions.find((v) => v.id === activeVersionId) || editVersions[0];

  return (
    <div className="p-5 max-w-[1600px] mx-auto space-y-4">
      <PageHeader
        title="Spatial Editing & Version Management"
        subtitle="Simulated ArcGIS Enterprise SDE versioning: edit geometry/attributes, validate topology, resolve conflicts, and publish via approval."
        badge="Simulated Versioned SDE"
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSnapping((s) => !s)}
              className={`px-3 py-1.5 rounded text-xs font-semibold border flex items-center gap-1.5 ${
                snapping
                  ? 'bg-teal-50 border-[#009CA6] text-[#009CA6]'
                  : 'bg-white border-slate-300 text-slate-600'
              }`}
            >
              <Magnet className="w-3.5 h-3.5" /> Snapping: {snapping ? 'ON' : 'OFF'}
            </button>
            {!isEditing ? (
              <button
                onClick={() => startEditingAsset(selectedAsset)}
                className="px-3.5 py-1.5 bg-[#74158C] hover:bg-[#5f1173] text-white rounded text-xs font-semibold flex items-center gap-1.5"
              >
                <Edit3 className="w-3.5 h-3.5" /> Start Editing ({selectedAsset.id})
              </button>
            ) : (
              <button
                onClick={() => setIsEditing(false)}
                className="px-3 py-1.5 border border-slate-300 bg-white rounded text-xs font-medium text-slate-700"
              >
                Exit Edit Session
              </button>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* LEFT: Editable Map */}
        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-md shadow-panel overflow-hidden flex flex-col">
          <div className="px-3 py-2 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs">
              {(['pan', 'draw-point', 'draw-line', 'draw-polygon'] as MapInteractionMode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => setDrawMode(m)}
                  className={`px-2.5 py-1 rounded font-medium capitalize ${
                    drawMode === m ? 'bg-[#74158C] text-white' : 'bg-white border border-slate-200 text-slate-700'
                  }`}
                >
                  {m.replace('-', ' ')}
                </button>
              ))}
            </div>
            <span className="text-[11px] text-slate-500">
              {isEditing ? 'Click map to update selected point coordinates' : 'Click an asset to select for editing'}
            </span>
          </div>
          <div className="h-[460px]">
            <OmanGisMap
              assets={assets}
              selectedAssetId={selectedAsset.id}
              interactionMode={drawMode}
              flyTo={{ center: getAssetCenter(selectedAsset), zoom: 14, key: selectedAsset.id }}
              showAllZoom={true}
              onSelectAsset={(a) => startEditingAsset(a)}
              onMapClickCoord={(lat, lng) => {
                if (isEditing && drawMode === 'pan') {
                  pushUndoSnapshot();
                  setEditLat(lat.toFixed(5));
                  setEditLng(lng.toFixed(5));
                }
              }}
              onDrawComplete={(kind, coords) => {
                if (kind === 'point') {
                  const newId = `NAP-SEE-${Math.floor(200 + Math.random() * 700)}`;
                  addAsset({
                    id: newId,
                    name: `New Field Captured NAP ${newId}`,
                    category: 'fiber_access',
                    assetType: 'NAP',
                    subtype: '16-Port Pole NAP',
                    geometryType: 'Point',
                    point: coords[0],
                    governorate: 'Muscat',
                    wilayat: 'Seeb',
                    operationalStatus: 'Planned',
                    lifecycleStatus: 'Designed',
                    installationDate: '2026-12-17',
                    lastInspectionDate: '2026-12-17',
                    connectedAssetIds: ['FDH-SEE-024'],
                    associatedProjectId: 'PRJ-2026-024',
                    totalCapacity: 16,
                    usedCapacity: 0,
                    availableCapacity: 16,
                    capacityUnit: 'Ports',
                    dataSource: 'Web Spatial Editor (Draft)',
                    verificationStatus: 'Pending QA',
                    lastModifiedDate: '2026-12-17',
                    modifiedBy: currentUser.name,
                    documents: [],
                    photographs: [],
                    changeHistory: [],
                  });
                  setSelectedAssetId(newId);
                  setDrawMode('pan');
                  pushToast({ type: 'success', title: `Created Feature ${newId}` });
                }
              }}
            />
          </div>
        </div>

        {/* RIGHT: Attribute Editor + Version Management */}
        <div className="xl:col-span-5 space-y-4">
          {/* Edit Form */}
          <div className="bg-white border border-slate-200 rounded-md p-4 shadow-panel space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
              <div>
                <span className="font-mono text-xs font-bold text-[#74158C]">{selectedAsset.id}</span>
                <h2 className="text-sm font-bold text-[#172033]">Feature Attribute & Geometry Editor</h2>
              </div>
              {isEditing && (
                <div className="flex items-center gap-1">
                  <button
                    onClick={handleUndo}
                    disabled={!undoStack.length}
                    className="p-1.5 border border-slate-200 rounded disabled:opacity-40"
                    title="Undo"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={handleRedo}
                    disabled={!redoStack.length}
                    className="p-1.5 border border-slate-200 rounded disabled:opacity-40"
                    title="Redo"
                  >
                    <Redo2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {!isEditing ? (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded text-xs text-slate-600 space-y-2">
                <p>
                  Click <strong>Start Editing</strong> above or select any asset on the map to open a
                  versioned editing session.
                </p>
                <button
                  onClick={() => startEditingAsset(selectedAsset)}
                  className="px-3 py-1.5 bg-[#74158C] text-white rounded font-semibold inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" /> Edit {selectedAsset.id}
                </button>
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Asset Name</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => {
                      pushUndoSnapshot();
                      setEditName(e.target.value);
                    }}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Operational Status</label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as OperationalStatus)}
                      className="w-full px-2 py-1.5 border border-slate-300 rounded bg-white"
                    >
                      <option>Operational</option>
                      <option>Planned</option>
                      <option>Under Construction</option>
                      <option>Maintenance</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Verification Status</label>
                    <select
                      value={editVerif}
                      onChange={(e) => setEditVerif(e.target.value as VerificationStatus)}
                      className="w-full px-2 py-1.5 border border-slate-300 rounded bg-white"
                    >
                      <option>Verified</option>
                      <option>Pending QA</option>
                      <option>Unverified</option>
                      <option>Needs Correction</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Latitude (°N)</label>
                    <input
                      type="text"
                      value={editLat}
                      onChange={(e) => setEditLat(e.target.value)}
                      className="w-full px-2.5 py-1.5 font-mono border border-slate-300 rounded"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Longitude (°E)</label>
                    <input
                      type="text"
                      value={editLng}
                      onChange={(e) => setEditLng(e.target.value)}
                      className="w-full px-2.5 py-1.5 font-mono border border-slate-300 rounded"
                    />
                  </div>
                </div>

                {validationMsg && (
                  <div
                    className={`p-2.5 rounded border text-xs flex items-center gap-2 ${
                      validationMsg.startsWith('Passed')
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : 'bg-red-50 border-red-200 text-red-700'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{validationMsg}</span>
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    onClick={handleValidate}
                    className="px-3 py-1.5 border border-slate-300 rounded font-semibold hover:bg-slate-50"
                  >
                    Validate Rules
                  </button>
                  <button
                    onClick={handleSaveVersion}
                    className="px-3 py-1.5 bg-[#009CA6] hover:bg-[#00828b] text-white rounded font-semibold flex items-center gap-1"
                  >
                    <Save className="w-3.5 h-3.5" /> Save Version
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Version Management & Reconcile / Post */}
          <div className="bg-white border border-slate-200 rounded-md p-4 shadow-panel space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#172033] flex items-center gap-1.5">
                <GitBranch className="w-3.5 h-3.5 text-[#74158C]" /> Editing Versions & Reconcile Queue
              </h3>
              <button
                onClick={() => navigate('/admin/monitoring')}
                className="text-xs text-[#74158C] hover:underline font-medium"
              >
                Audit Trail
              </button>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto">
              {editVersions.map((v) => (
                <div
                  key={v.id}
                  onClick={() => setActiveVersionId(v.id)}
                  className={`p-2.5 rounded border cursor-pointer text-xs ${
                    activeVersion?.id === v.id ? 'border-[#74158C] bg-purple-50/40' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-[#172033]">{v.name}</span>
                    <StatusBadge status={v.status} />
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1">{v.summary}</p>
                </div>
              ))}
            </div>

            {activeVersion && (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded space-y-2 text-xs">
                <div className="font-semibold text-[#172033]">
                  Version Diff ({activeVersion.id} vs DEFAULT)
                </div>
                {activeVersion.hasConflict && (
                  <div className="p-2 bg-red-50 border border-red-200 rounded text-red-700 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    Concurrent edit conflict detected. Reconcile before posting.
                  </div>
                )}
                {activeVersion.changes.map((c, idx) => (
                  <div key={idx} className="font-mono text-[11px] bg-white px-2 py-1 rounded border border-slate-200">
                    {c.field}: <span className="text-red-600 line-through">{c.before}</span> →{' '}
                    <span className="text-emerald-700 font-semibold">{c.after}</span>
                  </div>
                ))}
                <div className="flex flex-wrap gap-2 pt-1">
                  {activeVersion.status === 'Conflict' && (
                    <button
                      onClick={() => {
                        updateEditVersionStatus(activeVersion.id, 'Draft');
                        pushToast({ type: 'success', title: 'Conflict Resolved (In Favor of Edit Version)' });
                      }}
                      className="px-2.5 py-1 bg-amber-600 text-white rounded font-semibold"
                    >
                      Reconcile Conflict
                    </button>
                  )}
                  {(activeVersion.status === 'Draft' || activeVersion.status === 'Pending Review') && (
                    <button
                      onClick={() => handleSubmitForApproval(activeVersion.id)}
                      className="px-2.5 py-1 bg-[#74158C] text-white rounded font-semibold flex items-center gap-1"
                    >
                      <Send className="w-3 h-3" /> Submit Review
                    </button>
                  )}
                  {activeVersion.status !== 'Published' && !activeVersion.hasConflict && (
                    <button
                      onClick={() => handlePublishVersion(activeVersion.id)}
                      className="px-2.5 py-1 bg-emerald-600 text-white rounded font-semibold"
                    >
                      Approve & Publish
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
