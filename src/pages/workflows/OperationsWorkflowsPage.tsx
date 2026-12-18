import React, { useState } from 'react';
import {
  Plus,
  Smartphone,
  Camera,
  MapPin,
  CheckCircle2,
  RotateCcw,
  RefreshCw,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PageHeader, StatusBadge } from '../../components/ui/EnterpriseUI';
import { OmanGisMap } from '../../components/map/OmanGisMap';
import { getAssetCenter } from '../../services/arcgisAdapter';
import { FieldAssignment } from '../../types/gis';

export const OperationsWorkflowsPage: React.FC = () => {
  const {
    fieldAssignments,
    addFieldAssignment,
    updateFieldAssignment,
    assets,
    updateAsset,
    currentUser,
    pushToast,
  } = useAppStore();

  const [selectedId, setSelectedId] = useState(fieldAssignments[0]?.id || 'WO-2026-0148');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newAssetId, setNewAssetId] = useState('NAP-SEE-0188');
  const [newAssignee, setNewAssignee] = useState('Salim Al-Harthy');
  const [newType, setNewType] = useState<FieldAssignment['type']>('Infrastructure Verification');

  const activeFa = fieldAssignments.find((f) => f.id === selectedId) || fieldAssignments[0];

  const handleCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const asset = assets.find((a) => a.id === newAssetId) || assets[0];
    const id = `WO-2026-${Math.floor(200 + Math.random() * 700)}`;
    addFieldAssignment({
      id,
      title: newTitle.trim(),
      type: newType,
      status: 'Assigned',
      mobileSyncStatus: 'Synced',
      assignee: newAssignee,
      team: 'Muscat North Mobile GIS Crew A',
      assetId: asset.id,
      governorate: asset.governorate,
      wilayat: asset.wilayat,
      coordinates: getAssetCenter(asset),
      dueDate: '2026-12-28',
      observations: 'Dispatched from Office Operations Workflow. Available on iOS/Android Mobile GIS.',
      checklist: [
        { label: 'Sub-meter GNSS coordinate capture', checked: false },
        { label: 'Asset verification & port audit', checked: false },
        { label: 'Geotagged photo evidence capture', checked: false },
      ],
      photos: [],
    });
    setSelectedId(id);
    setNewTitle('');
    setShowCreateModal(false);
    pushToast({ type: 'success', title: `Field Assignment ${id} Dispatched to Mobile GIS` });
  };

  const handleSimulateMobileCapture = () => {
    if (!activeFa) return;
    updateFieldAssignment(activeFa.id, {
      status: 'Submitted for QA',
      mobileSyncStatus: 'Synced',
      submittedAt: '2026-12-17 16:58',
      gpsAccuracyMeters: 0.7,
      observations: `${activeFa.observations} [Mobile Sync: Field survey completed with GNSS 0.7m accuracy & geotagged photo uploaded.]`,
      checklist: activeFa.checklist.map((c) => ({ ...c, checked: true })),
      photos: [
        ...activeFa.photos,
        {
          id: `MOB-${Date.now()}`,
          caption: `Mobile GIS Field Capture — ${activeFa.assetId}`,
          capturedAt: '2026-12-17 16:56',
          capturedBy: activeFa.assignee,
          gps: `${activeFa.coordinates[0].toFixed(4)}° N, ${activeFa.coordinates[1].toFixed(4)}° E`,
          tag: 'Site',
        },
      ],
    });
    pushToast({
      type: 'info',
      title: 'Mobile GIS Submission Synced',
      message: `${activeFa.id} uploaded to Office QA Review queue.`,
    });
  };

  const handleQaApprove = () => {
    if (!activeFa) return;
    updateFieldAssignment(activeFa.id, { status: 'Verified & Approved', mobileSyncStatus: 'Synced' });
    updateAsset(
      activeFa.assetId,
      {
        verificationStatus: 'Verified',
        lastInspectionDate: '2026-12-17',
      },
      currentUser.name
    );
    pushToast({
      type: 'success',
      title: 'QA Approved & Enterprise GIS Updated',
      message: `${activeFa.assetId} marked Verified in master geodatabase.`,
    });
  };

  return (
    <div className="p-5 max-w-[1600px] mx-auto space-y-4">
      <PageHeader
        title="Operations & Field Workflows"
        subtitle="Dispatch site inspections, infrastructure verifications, and mobile GIS surveys (iOS/Android offline sync) with office QA governance."
        badge="Mobile GIS & Field QA"
        actions={
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-3.5 py-1.5 bg-[#74158C] hover:bg-[#5f1173] text-white rounded text-xs font-semibold flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Create Field Assignment
          </button>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Field Assignment Queue */}
        <div className="xl:col-span-4 space-y-2.5">
          {fieldAssignments.map((fa) => (
            <div
              key={fa.id}
              onClick={() => setSelectedId(fa.id)}
              className={`bg-white border rounded-md p-3.5 shadow-panel cursor-pointer text-xs ${
                activeFa?.id === fa.id ? 'border-[#009CA6] ring-1 ring-[#009CA6]/25' : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-[#009CA6]">{fa.id}</span>
                <StatusBadge status={fa.status} />
              </div>
              <div className="font-bold text-[#172033] text-[13px] mt-1">{fa.title}</div>
              <div className="text-slate-500 mt-1 flex justify-between">
                <span>
                  {fa.assignee} • {fa.assetId}
                </span>
                <span className="font-medium text-slate-600">{fa.mobileSyncStatus}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Detail, Mobile GIS Telemetry & QA Review */}
        {activeFa && (
          <div className="xl:col-span-8 space-y-4">
            <div className="bg-white border border-slate-200 rounded-md p-4 shadow-panel space-y-4 text-xs">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[#009CA6]">{activeFa.id}</span>
                    <StatusBadge status={activeFa.status} />
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium flex items-center gap-1">
                      <Smartphone className="w-3 h-3 text-[#74158C]" /> {activeFa.mobileSyncStatus}
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-[#172033] mt-1">{activeFa.title}</h2>
                  <p className="text-slate-500">
                    {activeFa.team} ({activeFa.assignee}) • Asset {activeFa.assetId} • {activeFa.wilayat}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {activeFa.status !== 'Verified & Approved' && (
                    <button
                      onClick={handleSimulateMobileCapture}
                      className="px-3 py-1.5 bg-[#009CA6] hover:bg-[#00828b] text-white rounded font-semibold flex items-center gap-1"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Simulate Mobile Sync
                    </button>
                  )}
                  <button
                    onClick={() => {
                      updateFieldAssignment(activeFa.id, { status: 'Returned' });
                      pushToast({ type: 'warning', title: `${activeFa.id} Returned to Field Crew` });
                    }}
                    className="px-3 py-1.5 border border-red-300 text-red-700 rounded font-semibold flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Return
                  </button>
                  <button
                    onClick={handleQaApprove}
                    className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-semibold flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> QA Approve & Update GIS
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded space-y-1.5">
                    <div className="font-bold text-[#172033]">Field Observations & GPS Telemetry</div>
                    <p className="text-slate-700">{activeFa.observations}</p>
                    <div className="flex items-center gap-3 pt-1 text-[11px] text-slate-500">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#74158C]" />
                        {activeFa.coordinates[0].toFixed(4)}° N, {activeFa.coordinates[1].toFixed(4)}° E
                      </span>
                      <span>GNSS Accuracy: {activeFa.gpsAccuracyMeters ?? 1.2} m</span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="font-bold text-[#172033]">Field Inspection Checklist</div>
                    {activeFa.checklist.map((c, i) => (
                      <div key={i} className="flex items-center gap-2 p-2 border border-slate-200 rounded">
                        <input type="checkbox" checked={c.checked} readOnly className="accent-[#009CA6]" />
                        <span className={c.checked ? 'text-[#172033]' : 'text-slate-500'}>{c.label}</span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1.5">
                    <div className="font-bold text-[#172033] flex items-center gap-1.5">
                      <Camera className="w-3.5 h-3.5 text-[#74158C]" /> Geotagged Photo Evidence ({activeFa.photos.length})
                    </div>
                    {activeFa.photos.length === 0 ? (
                      <p className="text-slate-400">Awaiting mobile photo upload.</p>
                    ) : (
                      activeFa.photos.map((ph) => (
                        <div key={ph.id} className="p-2 bg-slate-50 border border-slate-200 rounded">
                          <div className="font-semibold text-[#172033]">{ph.caption}</div>
                          <div className="text-[11px] text-slate-500">
                            {ph.gps} • {ph.capturedAt}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="h-[340px] border border-slate-200 rounded overflow-hidden">
                  <OmanGisMap
                    assets={assets}
                    selectedAssetId={activeFa.assetId}
                    flyTo={{ center: activeFa.coordinates, zoom: 14, key: activeFa.id }}
                    showAllZoom={true}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Create Field Assignment Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-[1200] bg-slate-900/45 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateAssignment}
            className="bg-white border border-slate-200 rounded-md max-w-md w-full p-5 shadow-elevated space-y-3 text-xs"
          >
            <h3 className="text-base font-bold text-[#172033]">Dispatch Field Assignment</h3>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Assignment Title</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Verify Al Khoud NAP-SEE-0188"
                className="w-full px-3 py-2 border border-slate-300 rounded"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Target Asset</label>
                <select
                  value={newAssetId}
                  onChange={(e) => setNewAssetId(e.target.value)}
                  className="w-full px-2 py-2 border border-slate-300 rounded bg-white"
                >
                  {assets
                    .filter((a) => a.geometryType === 'Point')
                    .map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.id} ({a.wilayat})
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Assignment Type</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as FieldAssignment['type'])}
                  className="w-full px-2 py-2 border border-slate-300 rounded bg-white"
                >
                  <option>Infrastructure Verification</option>
                  <option>Site Inspection</option>
                  <option>Field Survey</option>
                  <option>As-Built Capture</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Assign Field Engineer</label>
              <select
                value={newAssignee}
                onChange={(e) => setNewAssignee(e.target.value)}
                className="w-full px-2 py-2 border border-slate-300 rounded bg-white"
              >
                <option>Salim Al-Harthy</option>
                <option>Faisal Al-Shanfari</option>
                <option>Mazin Al-Riyami</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-3 py-1.5 border border-slate-300 rounded"
              >
                Cancel
              </button>
              <button type="submit" className="px-3.5 py-1.5 bg-[#74158C] text-white rounded font-semibold">
                Dispatch Assignment
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
