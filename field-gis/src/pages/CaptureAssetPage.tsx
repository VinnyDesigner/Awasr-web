import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Camera,
  Save,
  Send,
  AlertTriangle,
} from 'lucide-react';
import { useFieldStore } from '../store/useFieldStore';
import { GpsStatusChip } from '../components/MobileUI';
import { MobileOmanMap } from '../components/MobileOmanMap';
import { acquireFieldGps } from '../services/deviceAdapters';
import { createDemoPhotoSvgUrl, OMAN_FIELD_CENTER } from '../data/fieldDataset';
import { AssetCategoryType } from '../contracts/sharedApiContract';

const ASSET_TYPES: AssetCategoryType[] = [
  'NAP',
  'FDH',
  'Splitter',
  'Chamber',
  'Manhole',
  'Handhole',
  'OLT',
  'POP',
  'Technical Site',
];

export const CaptureAssetPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    assets,
    gpsMode,
    gpsAccuracyThresholdM,
    currentGps,
    setCurrentGps,
    captureNewAsset,
    addEvidence,
    pushToast,
  } = useFieldStore();

  const [step, setStep] = useState(1);
  const [assetType, setAssetType] = useState<AssetCategoryType>('NAP');
  const [pinCoord, setPinCoord] = useState<[number, number]>(
    currentGps.latitude && currentGps.longitude
      ? [currentGps.latitude, currentGps.longitude]
      : OMAN_FIELD_CENTER
  );
  const [manualReposition, setManualReposition] = useState(false);

  const [tempLocalId] = useState(() => `TMP-MOB-${Math.floor(1000 + Math.random() * 8999)}`);
  const [assetName, setAssetName] = useState('Seeb Al Hail Block 14 New NAP');
  const [subtype, setSubtype] = useState('16-Port Pole/Wall NAP');
  const [condition, setCondition] = useState<'Good' | 'Fair' | 'Damaged' | 'Needs Repair'>('Good');
  const [status, setStatus] = useState<'Operational' | 'Under Construction' | 'Planned'>('Under Construction');
  const [parentId, setParentId] = useState('FDH-SEE-024');
  const [capacity, setCapacity] = useState('16 Ports');
  const [projectId, setProjectId] = useState('PRJ-2026-024');
  const [notes, setNotes] = useState('');

  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoDesc, setPhotoDesc] = useState('New field asset installation view');

  const handleCaptureGps = async () => {
    const fix = await acquireFieldGps(gpsMode, OMAN_FIELD_CENTER, gpsAccuracyThresholdM);
    setCurrentGps(fix);
    if (fix.latitude && fix.longitude) {
      setPinCoord([fix.latitude, fix.longitude]);
    }
    pushToast({ type: fix.errorState ? 'warning' : 'success', title: fix.message });
  };

  const handleSimulatedPhoto = () => {
    setPhotoPreview(
      createDemoPhotoSvgUrl(`${assetType}: ${tempLocalId}`, `GPS ${pinCoord[0].toFixed(4)}, ${pinCoord[1].toFixed(4)}`, '#AD008B')
    );
    pushToast({ type: 'success', title: 'Geotagged Photo Attached' });
  };

  const missingFields = [
    !assetName.trim() ? 'Asset Name' : null,
    !projectId.trim() ? 'Associated Project' : null,
  ].filter(Boolean) as string[];

  const handleFinish = (submitForReview: boolean) => {
    if (missingFields.length > 0) {
      pushToast({ type: 'error', title: 'Missing Required Fields', message: missingFields.join(', ') });
      return;
    }

    captureNewAsset(
      {
        id: tempLocalId,
        tempLocalId,
        name: assetName.trim(),
        assetType,
        subtype,
        geometryType: 'Point',
        point: pinCoord,
        governorate: 'Muscat',
        wilayat: 'Seeb',
        operationalStatus: status,
        verificationStatus: submitForReview ? 'Pending QA' : 'Unverified',
        condition,
        parentAssetId: parentId,
        associatedProjectId: projectId,
        capacitySummary: capacity,
        lastVerifiedDate: new Date().toISOString().slice(0, 10),
        documents: [],
        notes,
      },
      submitForReview
    );

    if (photoPreview) {
      addEvidence({
        id: `EVD-${Date.now()}`,
        assetId: tempLocalId,
        category: 'Asset overview',
        description: photoDesc,
        imageDataUrl: photoPreview,
        capturedAt: new Date().toLocaleString(),
        latitude: pinCoord[0],
        longitude: pinCoord[1],
        accuracyMeters: currentGps.accuracyMeters,
        gpsSource: manualReposition ? 'Manual Pin' : currentGps.source,
        syncStatus: 'Pending Sync',
      });
    }

    pushToast({
      type: 'success',
      title: submitForReview ? 'Saved & Queued for QA' : 'Saved Offline Draft',
      message: `Local ID ${tempLocalId} will reconcile to Enterprise ID on sync.`,
    });
    navigate('/sync');
  };

  return (
    <div className="p-3.5 pb-28 space-y-4">
      {/* 5-Step Progress Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3 space-y-2">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-[#74158C]">Step {step} of 5</span>
          <span className="text-slate-500">
            {['Asset Type', 'GPS Location', 'Attributes', 'Evidence', 'Review & Save'][step - 1]}
          </span>
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {[1, 2, 3, 4, 5].map((n) => (
            <div
              key={n}
              className={`h-1.5 rounded-full ${
                n <= step ? 'bg-gradient-to-r from-[#74158C] to-[#AD008B]' : 'bg-slate-200'
              }`}
            />
          ))}
        </div>
      </div>

      {/* STEP 1: Select Asset Type */}
      {step === 1 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
          <h2 className="text-[16px] font-extrabold text-[#172033]">Select Telecommunications Asset Type</h2>
          <div className="grid grid-cols-2 gap-2.5">
            {ASSET_TYPES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setAssetType(t)}
                className={`min-h-[52px] p-3 rounded-2xl border text-left font-bold text-sm transition-colors ${
                  assetType === t
                    ? 'bg-[#74158C] text-white border-[#74158C]'
                    : 'bg-slate-50 border-slate-200 text-[#172033]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* STEP 2: Capture Location */}
      {step === 2 && (
        <div className="space-y-3">
          <GpsStatusChip
            gps={currentGps}
            thresholdM={gpsAccuracyThresholdM}
            onRefresh={() => void handleCaptureGps()}
          />

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-3.5 py-2.5 border-b border-slate-200 flex items-center justify-between text-xs">
              <span className="font-bold text-[#172033]">
                Pin: {pinCoord[0].toFixed(5)}° N, {pinCoord[1].toFixed(5)}° E
              </span>
              <button
                type="button"
                onClick={() => setManualReposition((m) => !m)}
                className={`px-2.5 py-1 rounded-lg font-bold ${
                  manualReposition ? 'bg-[#AD008B] text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {manualReposition ? 'Tap Map Active' : 'Reposition Manually'}
              </button>
            </div>
            <div className="h-60">
              <MobileOmanMap
                assets={assets}
                draftPin={pinCoord}
                interactiveTap={manualReposition}
                center={pinCoord}
                zoom={15}
                compact={true}
                onTapMapCoord={(lat, lng) => {
                  setPinCoord([lat, lng]);
                  pushToast({ type: 'info', title: 'Manual Pin Updated' });
                }}
              />
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-3 text-xs flex justify-between">
            <span className="text-slate-500">Associated Project Area</span>
            <strong className="font-mono text-[#74158C]">{projectId} (Seeb)</strong>
          </div>
        </div>
      )}

      {/* STEP 3: Dynamic Attributes */}
      {step === 3 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[15px] font-extrabold text-[#172033]">{assetType} Attributes</span>
            <span className="font-mono font-bold text-[#009CA6] bg-teal-50 px-2 py-0.5 rounded-full">
              {tempLocalId}
            </span>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Asset Name *</label>
            <input
              type="text"
              value={assetName}
              onChange={(e) => setAssetName(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Subtype</label>
              <input
                type="text"
                value={subtype}
                onChange={(e) => setSubtype(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Condition</label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value as typeof condition)}
                className="w-full min-h-[44px] px-2.5 rounded-xl border border-slate-300 bg-white text-xs"
              >
                <option>Good</option>
                <option>Fair</option>
                <option>Damaged</option>
                <option>Needs Repair</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Parent Network Asset</label>
              <select
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
                className="w-full min-h-[44px] px-2.5 rounded-xl border border-slate-300 bg-white text-xs"
              >
                {assets
                  .filter((a) => a.geometryType === 'Point')
                  .map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.id}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Capacity</label>
              <input
                type="text"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Installation Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as typeof status)}
                className="w-full min-h-[44px] px-2.5 rounded-xl border border-slate-300 bg-white text-xs"
              >
                <option>Under Construction</option>
                <option>Operational</option>
                <option>Planned</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Project ID *</label>
              <input
                type="text"
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 font-mono text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Field Observations</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
            />
          </div>
        </div>
      )}

      {/* STEP 4: Capture Evidence */}
      {step === 4 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 text-xs">
          <div className="text-[15px] font-extrabold text-[#172033]">Geotagged Photo Evidence</div>
          {photoPreview ? (
            <div className="space-y-2">
              <img src={photoPreview} alt="Captured asset" className="w-full h-44 object-cover rounded-2xl border border-slate-200" />
              <div className="text-[11px] text-slate-500">
                Geotag: {pinCoord[0].toFixed(5)}° N, {pinCoord[1].toFixed(5)}° E • {new Date().toLocaleTimeString()}
              </div>
            </div>
          ) : (
            <div className="h-36 rounded-2xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-500 gap-2">
              <Camera className="w-7 h-7 text-[#74158C]" />
              <span>No photograph attached yet</span>
            </div>
          )}

          <div>
            <label className="block font-bold text-slate-700 mb-1">Photo Description</label>
            <input
              type="text"
              value={photoDesc}
              onChange={(e) => setPhotoDesc(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleSimulatedPhoto}
              className="min-h-[46px] rounded-xl bg-[#009CA6] text-white font-bold flex items-center justify-center gap-1.5"
            >
              <Camera className="w-4 h-4" /> Capture Demo Photo
            </button>
            <label className="min-h-[46px] rounded-xl border border-slate-300 font-bold flex items-center justify-center gap-1.5 cursor-pointer">
              Upload Photo
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = () => setPhotoPreview(String(reader.result));
                    reader.readAsDataURL(file);
                  }
                }}
              />
            </label>
          </div>
        </div>
      )}

      {/* STEP 5: Review & Save */}
      {step === 5 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[15px] font-extrabold text-[#172033]">Review & Submit</span>
            <span className="font-mono font-bold text-[#74158C]">{tempLocalId}</span>
          </div>

          <div className="h-32 rounded-2xl overflow-hidden border border-slate-200">
            <MobileOmanMap assets={assets} draftPin={pinCoord} center={pinCoord} zoom={15} compact={true} />
          </div>

          <dl className="divide-y divide-slate-100 border border-slate-200 rounded-xl">
            {[
              ['Asset Type', assetType],
              ['Name', assetName],
              ['Parent Asset', parentId],
              ['Project', projectId],
              ['Coordinates', `${pinCoord[0].toFixed(5)}, ${pinCoord[1].toFixed(5)}`],
              ['Photo Attached', photoPreview ? 'Yes (Geotagged)' : 'None'],
            ].map(([k, v]) => (
              <div key={k} className="px-3 py-2 flex justify-between">
                <dt className="text-slate-500">{k}</dt>
                <dd className="font-bold text-[#172033]">{v}</dd>
              </div>
            ))}
          </dl>

          {missingFields.length > 0 ? (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Missing required fields: {missingFields.join(', ')}</span>
            </div>
          ) : (
            <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>All required attributes & spatial coordinates validated.</span>
            </div>
          )}
        </div>
      )}

      {/* Sticky Stepper Controls */}
      <div className="fixed sm:absolute bottom-0 inset-x-0 bg-white border-t border-slate-200 p-3 pb-safe flex items-center gap-2 z-40">
        {step > 1 && (
          <button
            type="button"
            onClick={() => setStep((s) => s - 1)}
            className="min-h-[46px] px-4 rounded-xl border border-slate-300 text-xs font-bold flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" /> Back
          </button>
        )}
        {step < 5 ? (
          <button
            type="button"
            onClick={() => setStep((s) => s + 1)}
            className="flex-1 min-h-[46px] rounded-xl bg-gradient-to-r from-[#74158C] to-[#AD008B] text-white text-sm font-bold flex items-center justify-center gap-1"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => handleFinish(false)}
              className="min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-xs font-bold flex items-center gap-1"
            >
              <Save className="w-4 h-4" /> Save Offline
            </button>
            <button
              type="button"
              onClick={() => handleFinish(true)}
              className="flex-1 min-h-[46px] rounded-xl bg-[#009CA6] text-white text-sm font-bold flex items-center justify-center gap-1.5"
            >
              <Send className="w-4 h-4" /> Submit Review
            </button>
          </>
        )}
      </div>
    </div>
  );
};
