import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Camera,
  Crosshair,
  AlertTriangle,
  Save,
  Send,
  FileText,
  ShieldAlert,
} from 'lucide-react';
import { useFieldStore } from '../store/useFieldStore';
import { FieldStatusPill, GpsStatusChip } from '../components/MobileUI';
import { MobileOmanMap } from '../components/MobileOmanMap';
import { acquireFieldGps } from '../services/deviceAdapters';
import { FieldAssetRecord } from '../contracts/sharedApiContract';

export const AssetVerifyPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    assets,
    workOrders,
    evidences,
    gpsMode,
    gpsAccuracyThresholdM,
    currentGps,
    setCurrentGps,
    submitAssetVerification,
    storageFullSim,
    pushToast,
  } = useFieldStore();

  const asset = assets.find((a) => a.id === id) || assets.find((a) => a.id === 'NAP-SEE-0186') || assets[0];
  const linkedWo = workOrders.find((w) => w.assetId === asset.id);
  const assetPhotos = evidences.filter((e) => e.assetId === asset.id);

  const [located, setLocated] = useState<'Yes' | 'No'>('Yes');
  const [matchesRecord, setMatchesRecord] = useState<'Yes' | 'No'>('Yes');
  const [condition, setCondition] = useState<FieldAssetRecord['condition']>(asset.condition);
  const [attributeAccurate, setAttributeAccurate] = useState<'Accurate' | 'Discrepancy'>('Accurate');
  const [capacityNote, setCapacityNote] = useState(asset.capacitySummary || '');
  const [discrepancyNote, setDiscrepancyNote] = useState('');
  const [notes, setNotes] = useState('');
  const [validationErr, setValidationErr] = useState<string | null>(null);

  const handleCaptureGps = async () => {
    const center = asset.point || [23.6372, 58.1942];
    const fix = await acquireFieldGps(gpsMode, center, gpsAccuracyThresholdM);
    setCurrentGps(fix);
    pushToast({
      type: fix.errorState ? 'warning' : 'success',
      title: fix.message,
    });
  };

  const handleSave = (submitForQa: boolean) => {
    setValidationErr(null);
    if (storageFullSim) {
      setValidationErr('Offline device storage is full. Free space in Offline Maps & Sync before saving.');
      return;
    }
    if (submitForQa && assetPhotos.length === 0) {
      setValidationErr('At least 1 geotagged photograph is required before submitting for Office QA.');
      return;
    }
    if (attributeAccurate === 'Discrepancy' && !discrepancyNote.trim()) {
      setValidationErr('Please describe the observed discrepancy before submitting.');
      return;
    }

    submitAssetVerification(
      asset.id,
      {
        condition,
        capacitySummary: capacityNote,
        notes: notes || discrepancyNote || asset.notes,
      },
      submitForQa,
      linkedWo?.id
    );

    pushToast({
      type: 'success',
      title: submitForQa ? 'Verification Submitted for QA' : 'Verification Draft Saved',
      message: submitForQa
        ? `${asset.id} queued for sync & Office QA review (authoritative GIS updated after approval).`
        : 'Saved locally in IndexedDB.',
    });
    navigate(submitForQa ? '/sync' : '/tasks');
  };

  return (
    <div className="pb-28">
      {/* Asset Header */}
      <div className="bg-white border-b border-slate-200 p-4 space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs font-extrabold text-[#74158C] bg-purple-50 px-2.5 py-0.5 rounded-full">
            {asset.id}
          </span>
          <FieldStatusPill status={asset.verificationStatus} />
        </div>
        <h2 className="text-[18px] font-extrabold text-[#172033] leading-snug">{asset.name}</h2>
        <p className="text-xs text-slate-500">
          {asset.assetType} • {asset.subtype} • {asset.wilayat}, {asset.governorate}
        </p>

        {/* Mini Location Map */}
        <div className="h-36 rounded-2xl overflow-hidden border border-slate-200 mt-2">
          <MobileOmanMap
            assets={[asset]}
            selectedAssetId={asset.id}
            gpsPoint={
              currentGps.latitude && currentGps.longitude
                ? [currentGps.latitude, currentGps.longitude]
                : null
            }
            center={asset.point || [23.6372, 58.1942]}
            zoom={15}
            compact={true}
          />
        </div>
      </div>

      <div className="p-3.5 space-y-3.5">
        {/* Existing GIS Metadata */}
        <div className="bg-white border border-slate-200 rounded-2xl p-3.5 space-y-2 text-xs">
          <div className="text-[13px] font-bold text-[#172033]">Authoritative GIS Record</div>
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-slate-50 p-2 rounded-xl">
              <span className="text-slate-400 block">Parent Asset</span>
              <strong className="font-mono">{asset.parentAssetId || 'Root'}</strong>
            </div>
            <div className="bg-slate-50 p-2 rounded-xl">
              <span className="text-slate-400 block">Project</span>
              <strong className="font-mono text-[#74158C]">{asset.associatedProjectId}</strong>
            </div>
            <div className="bg-slate-50 p-2 rounded-xl">
              <span className="text-slate-400 block">Last Verified</span>
              <strong>{asset.lastVerifiedDate}</strong>
            </div>
            <div className="bg-slate-50 p-2 rounded-xl">
              <span className="text-slate-400 block">Record Coords</span>
              <strong className="font-mono text-[11px]">
                {asset.point ? `${asset.point[0].toFixed(4)}, ${asset.point[1].toFixed(4)}` : 'Linear'}
              </strong>
            </div>
          </div>
          {asset.documents.length > 0 && (
            <div className="pt-1 flex flex-wrap gap-1.5">
              {asset.documents.map((d) => (
                <span key={d.id} className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 text-[11px] font-medium">
                  <FileText className="w-3 h-3 text-[#009CA6]" /> {d.title}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* GPS Capture */}
        <GpsStatusChip gps={currentGps} thresholdM={gpsAccuracyThresholdM} onRefresh={() => void handleCaptureGps()} />

        {/* Field Verification Form */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3.5 text-sm">
          <div className="text-[15px] font-extrabold text-[#172033]">Field Verification Checklist</div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">Asset located at site?</label>
            <div className="grid grid-cols-2 gap-2">
              {(['Yes', 'No'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setLocated(v)}
                  className={`min-h-[44px] rounded-xl border font-bold text-xs ${
                    located === v ? 'bg-[#74158C] text-white border-[#74158C]' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">
              Physical location matches GIS record?
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['Yes', 'No'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setMatchesRecord(v)}
                  className={`min-h-[44px] rounded-xl border font-bold text-xs ${
                    matchesRecord === v
                      ? 'bg-[#009CA6] text-white border-[#009CA6]'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">Observed Asset Condition</label>
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value as FieldAssetRecord['condition'])}
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm font-medium"
            >
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
              <option value="Damaged">Damaged</option>
              <option value="Needs Repair">Needs Repair</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">Attribute Accuracy</label>
            <div className="grid grid-cols-2 gap-2">
              {(['Accurate', 'Discrepancy'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setAttributeAccurate(v)}
                  className={`min-h-[44px] rounded-xl border font-bold text-xs ${
                    attributeAccurate === v
                      ? v === 'Discrepancy'
                        ? 'bg-amber-600 text-white border-amber-600'
                        : 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  {v === 'Discrepancy' ? 'Report Discrepancy' : 'Attributes Accurate'}
                </button>
              ))}
            </div>
          </div>

          {attributeAccurate === 'Discrepancy' && (
            <div>
              <label className="block text-xs font-bold text-amber-700 mb-1">Discrepancy Details *</label>
              <textarea
                rows={2}
                value={discrepancyNote}
                onChange={(e) => setDiscrepancyNote(e.target.value)}
                placeholder="Describe port count, label, or coordinate offset..."
                className="w-full p-2.5 rounded-xl border border-amber-300 bg-amber-50/40 text-xs"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Permitted Capacity Update</label>
            <input
              type="text"
              value={capacityNote}
              onChange={(e) => setCapacityNote(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Verification Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Field observations..."
              className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
            />
          </div>

          {/* Photo Evidence Section */}
          <div className="pt-2 border-t border-slate-100 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#172033]">
                Required Photo Evidence ({assetPhotos.length})
              </span>
              <button
                type="button"
                onClick={() => navigate(`/capture/evidence?asset=${asset.id}&wo=${linkedWo?.id || ''}`)}
                className="px-3 py-1.5 rounded-xl bg-purple-50 text-[#74158C] font-bold text-xs flex items-center gap-1"
              >
                <Camera className="w-3.5 h-3.5" /> Add Photo
              </button>
            </div>
            {assetPhotos.length > 0 && (
              <div className="grid grid-cols-2 gap-2">
                {assetPhotos.map((p) => (
                  <div key={p.id} className="rounded-xl overflow-hidden border border-slate-200">
                    <img src={p.imageDataUrl} alt={p.description} className="w-full h-20 object-cover" />
                    <div className="p-1.5 text-[10px] font-medium truncate">{p.category}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* QA Governance Notice */}
        <div className="p-3 rounded-2xl bg-blue-50 border border-blue-200 text-[11.5px] text-blue-900 flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <span>
            Submitted field verifications enter <strong>Office QA Review</strong> and never directly overwrite
            authoritative GIS data without approval.
          </span>
        </div>

        {validationErr && (
          <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{validationErr}</span>
          </div>
        )}
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="fixed sm:absolute bottom-0 inset-x-0 bg-white border-t border-slate-200 p-3 pb-safe flex items-center gap-2 z-40">
        <button
          type="button"
          onClick={() => void handleCaptureGps()}
          className="min-h-[46px] px-3 rounded-xl border border-slate-300 text-xs font-bold text-[#172033] flex items-center gap-1"
          title="Capture current GPS"
        >
          <Crosshair className="w-4 h-4 text-[#009CA6]" /> GPS
        </button>
        <button
          type="button"
          onClick={() => handleSave(false)}
          className="min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-xs font-bold text-[#172033] flex items-center gap-1"
        >
          <Save className="w-4 h-4" /> Draft
        </button>
        <button
          type="button"
          onClick={() => handleSave(true)}
          className="flex-1 min-h-[46px] px-4 rounded-xl bg-gradient-to-r from-[#74158C] to-[#AD008B] text-white text-sm font-bold flex items-center justify-center gap-1.5 shadow"
        >
          <Send className="w-4 h-4" /> Submit for QA
        </button>
      </div>
    </div>
  );
};
