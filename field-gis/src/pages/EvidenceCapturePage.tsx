import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Camera,
  CheckCircle2,
  Crosshair,
  FolderOpen,
  Image as ImageIcon,
  MapPin,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useFieldStore } from '../store/useFieldStore';
import {
  GeotaggedEvidence,
  GpsSourceKind,
  PhotoCategory,
} from '../contracts/sharedApiContract';
import { acquireFieldGps } from '../services/deviceAdapters';
import { createDemoPhotoSvgUrl } from '../data/fieldDataset';
import { FieldStatusPill, GpsStatusChip } from '../components/MobileUI';
import { MobileOmanMap } from '../components/MobileOmanMap';

const PHOTO_CATEGORIES: PhotoCategory[] = [
  'Asset overview',
  'Asset identification',
  'Infrastructure condition',
  'Route observation',
  'Site inspection',
  'As-built evidence',
];

export default function EvidenceCapturePage() {
  const [searchParams] = useSearchParams();
  const initialAssetId = searchParams.get('assetId') || '';
  const initialTaskId = searchParams.get('taskId') || '';
  const initialSurveyId = searchParams.get('surveyId') || '';

  const {
    assets,
    workOrders,
    surveys,
    evidences,
    isOnline,
    gpsMode,
    gpsAccuracyThresholdM,
    currentGps,
    setCurrentGps,
    storageFullSim,
    addEvidence,
    pushToast,
  } = useFieldStore();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraDeniedSim, setCameraDeniedSim] = useState(false);

  const [assetId, setAssetId] = useState<string>(initialAssetId || assets[0]?.id || '');
  const [workOrderId, setWorkOrderId] = useState<string>(initialTaskId || '');
  const [surveyId, setSurveyId] = useState<string>(initialSurveyId || '');
  const [category, setCategory] = useState<PhotoCategory>('Asset overview');
  const [description, setDescription] = useState('');

  // Staged captured photos before batch commit to evidence repository
  const [stagedPhotos, setStagedPhotos] = useState<
    {
      id: string;
      imageDataUrl: string;
      capturedAt: string;
      latitude: number | null;
      longitude: number | null;
      accuracyMeters: number | null;
      gpsSource: GpsSourceKind;
      description: string;
      category: PhotoCategory;
    }[]
  >([]);

  const [manualCoordOverride, setManualCoordOverride] = useState<[number, number] | null>(null);
  const [manualPinMode, setManualPinMode] = useState(false);

  const selectedAsset = assets.find((a) => a.id === assetId);
  const surveyList = Object.values(surveys);

  // Stop active camera stream on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const startLiveCamera = async () => {
    if (cameraDeniedSim) {
      setCameraError(
        'Camera permission denied (simulated). Grant camera access in device settings or upload an existing field photograph.'
      );
      return;
    }
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        'Live browser camera API is unavailable in this environment. Use "Upload Photo" or "Simulated Field Camera" below.'
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Camera access blocked';
      setCameraError(
        `Camera permission denied or device unavailable (${msg}). You can select an existing image or use the clearly labeled simulated camera.`
      );
      setCameraActive(false);
    }
  };

  const refreshGps = async () => {
    const center: [number, number] = selectedAsset?.point || [23.6372, 58.1942];
    const fix = await acquireFieldGps(gpsMode, center, gpsAccuracyThresholdM);
    setCurrentGps(fix);
    if (fix.errorState) {
      pushToast({ type: 'warning', title: 'GPS Notice', message: fix.message });
    } else {
      pushToast({
        type: 'success',
        title: 'GPS Position Updated',
        message: `${fix.latitude?.toFixed(5)}, ${fix.longitude?.toFixed(5)} (±${fix.accuracyMeters} m)`,
      });
    }
  };

  const resolveMetadataGps = (): {
    latitude: number | null;
    longitude: number | null;
    accuracyMeters: number | null;
    gpsSource: GpsSourceKind;
  } => {
    if (manualCoordOverride) {
      return {
        latitude: manualCoordOverride[0],
        longitude: manualCoordOverride[1],
        accuracyMeters: null,
        gpsSource: 'Manual Pin',
      };
    }
    if (currentGps.latitude !== null && currentGps.longitude !== null) {
      return {
        latitude: currentGps.latitude,
        longitude: currentGps.longitude,
        accuracyMeters: currentGps.accuracyMeters,
        gpsSource: currentGps.source,
      };
    }
    // Never silently fabricate GPS metadata when GPS is unavailable
    return {
      latitude: null,
      longitude: null,
      accuracyMeters: null,
      gpsSource: 'Unavailable',
    };
  };

  const stageCapturedImage = (imageDataUrl: string) => {
    const gpsMeta = resolveMetadataGps();
    const id = `STG-${Date.now().toString().slice(-5)}`;
    setStagedPhotos((prev) => [
      {
        id,
        imageDataUrl,
        capturedAt: new Date().toLocaleString(),
        latitude: gpsMeta.latitude,
        longitude: gpsMeta.longitude,
        accuracyMeters: gpsMeta.accuracyMeters,
        gpsSource: gpsMeta.gpsSource,
        description:
          description.trim() ||
          `${category} evidence for ${selectedAsset ? selectedAsset.id : 'Field Observation'}`,
        category,
      },
      ...prev,
    ]);
    pushToast({
      type: 'success',
      title: 'Photo Staged for Review',
      message:
        gpsMeta.gpsSource === 'Unavailable'
          ? 'Saved with GPS Source: Unavailable (not fabricated).'
          : `Tagged via ${gpsMeta.gpsSource}.`,
    });
  };

  const handleSnapshotFromVideo = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    stageCapturedImage(dataUrl);
  };

  const handleSimulatedShutter = () => {
    const subtitle = `${selectedAsset ? selectedAsset.id : 'Field Capture'} • ${category} • ${new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
    const accent = category === 'Infrastructure condition' ? '#D97706' : '#009CA6';
    const url = createDemoPhotoSvgUrl(`Simulated Field Photo — ${category}`, subtitle, accent);
    stageCapturedImage(url);
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          stageCapturedImage(reader.result);
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleSaveEvidenceBatch = () => {
    if (stagedPhotos.length === 0) {
      pushToast({
        type: 'warning',
        title: 'No Photographs Staged',
        message: 'Capture a live/simulated photo or attach an image before saving.',
      });
      return;
    }
    if (storageFullSim) {
      pushToast({
        type: 'error',
        title: 'Offline Storage Full',
        message: 'Remove unused offline map areas in Offline & Sync before saving large photo batches.',
      });
      return;
    }

    stagedPhotos.forEach((p, idx) => {
      const item: GeotaggedEvidence = {
        id: `EVD-${Date.now().toString().slice(-4)}-${idx + 1}`,
        assetId: assetId || undefined,
        workOrderId: workOrderId || undefined,
        surveyId: surveyId || undefined,
        category: p.category,
        description: p.description,
        imageDataUrl: p.imageDataUrl,
        capturedAt: p.capturedAt,
        latitude: p.latitude,
        longitude: p.longitude,
        accuracyMeters: p.accuracyMeters,
        gpsSource: p.gpsSource,
        syncStatus: isOnline ? 'Synced' : 'Pending Sync',
      };
      addEvidence(item);
    });

    const count = stagedPhotos.length;
    setStagedPhotos([]);
    setDescription('');
    stopCamera();
    pushToast({
      type: 'success',
      title: `${count} Evidence Photo${count > 1 ? 's' : ''} Saved`,
      message: isOnline
        ? 'Attached to record and queued for enterprise sync.'
        : 'Stored offline in IndexedDB for synchronization when online.',
    });
  };

  const currentMeta = resolveMetadataGps();
  const pinLocation: [number, number] | null =
    currentMeta.latitude !== null && currentMeta.longitude !== null
      ? [currentMeta.latitude, currentMeta.longitude]
      : selectedAsset?.point || null;

  return (
    <div className="p-4 space-y-4 pb-24">
      {/* Camera-First Viewfinder Card */}
      <div className="bg-[#161C30] text-white rounded-2xl overflow-hidden shadow-sm border border-[#242D4A]">
        <div className="px-4 py-3 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-[#00D4E0]" />
            <div>
              <p className="text-[13px] font-bold leading-tight">Geotagged Evidence Camera</p>
              <p className="text-[11px] text-white/65">
                Multi-photo capture • Auto timestamp & GNSS tag
              </p>
            </div>
          </div>
          <label className="flex items-center gap-1.5 text-[11px] font-medium text-white/80 cursor-pointer">
            <input
              type="checkbox"
              checked={cameraDeniedSim}
              onChange={(e) => {
                setCameraDeniedSim(e.target.checked);
                if (e.target.checked) stopCamera();
              }}
              className="rounded accent-[#AD008B]"
            />
            Sim Denied
          </label>
        </div>

        {/* Viewfinder */}
        <div className="relative bg-[#0E1322] aspect-[4/3] w-full flex flex-col items-center justify-center overflow-hidden">
          {cameraActive ? (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="p-5 text-center space-y-3 max-w-xs">
              <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center mx-auto">
                <Camera className="w-6 h-6 text-[#00D4E0]" />
              </div>
              <p className="text-[13px] font-semibold text-white">
                {cameraError ? 'Camera Stream Unavailable' : 'Camera Viewfinder Ready'}
              </p>
              <p className="text-[11.5px] text-white/70 leading-relaxed">
                {cameraError ||
                  'Activate device camera, upload from gallery, or capture a clearly labeled simulated field frame.'}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={startLiveCamera}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#009CA6] text-white text-[12.5px] font-semibold flex items-center gap-1.5"
                >
                  <Camera className="w-4 h-4" /> Open Live Camera
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white/10 border border-white/20 text-white text-[12.5px] font-semibold flex items-center gap-1.5"
                >
                  <FolderOpen className="w-4 h-4" /> Upload Photo
                </button>
              </div>
            </div>
          )}

          {/* Top overlay GPS badge inside viewfinder */}
          <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <span
              className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold backdrop-blur-md border ${
                currentMeta.gpsSource === 'Unavailable'
                  ? 'bg-red-950/80 text-red-200 border-red-400/40'
                  : 'bg-black/60 text-white border-white/20'
              }`}
            >
              {currentMeta.latitude !== null && currentMeta.longitude !== null
                ? `${currentMeta.latitude.toFixed(5)}, ${currentMeta.longitude.toFixed(5)} (${currentMeta.gpsSource})`
                : 'GPS Unavailable — No Fabricated Coords'}
            </span>
            <span className="px-2 py-1 rounded-full text-[10.5px] font-semibold bg-black/60 text-white/90 border border-white/15">
              {stagedPhotos.length} staged
            </span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            multiple
            onChange={handleFileSelected}
            className="hidden"
          />
        </div>

        {/* Camera Action Bar */}
        <div className="p-3 bg-[#161C30] flex flex-wrap items-center justify-between gap-2">
          {cameraActive ? (
            <>
              <button
                type="button"
                onClick={stopCamera}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-white/10 text-white text-[12.5px] font-semibold"
              >
                Close Camera
              </button>
              <button
                type="button"
                onClick={handleSnapshotFromVideo}
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r from-[#009CA6] to-[#74158C] text-white text-[13.5px] font-bold flex items-center justify-center gap-2 shadow-sm"
              >
                <Camera className="w-4 h-4" /> Capture Geotagged Frame
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleSimulatedShutter}
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r from-[#74158C] to-[#AD008B] text-white text-[13px] font-bold flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" /> Capture Demo Field Photo
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/10 text-white text-[12.5px] font-semibold flex items-center gap-1.5"
              >
                <Upload className="w-4 h-4" /> File
              </button>
            </>
          )}
        </div>
      </div>

      {/* Metadata & Associations Form */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3.5 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[15px] font-bold text-[#172033]">Evidence Associations & Metadata</h2>
          <GpsStatusChip
            gps={currentGps}
            thresholdM={gpsAccuracyThresholdM}
            onRefresh={refreshGps}
          />
        </div>

        <div className="grid grid-cols-1 gap-3">
          <div>
            <label className="block text-[12px] font-semibold text-slate-600 mb-1">
              Photo Category *
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {PHOTO_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`min-h-[40px] px-2.5 py-1.5 rounded-xl text-[12px] font-semibold text-left border transition-colors ${
                    category === cat
                      ? 'bg-[#74158C]/10 border-[#74158C] text-[#74158C]'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-slate-600 mb-1">
              Associated Network Asset
            </label>
            <select
              value={assetId}
              onChange={(e) => setAssetId(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-white text-[13.5px] text-[#172033]"
            >
              <option value="">-- Optional: Unlinked Site Photo --</option>
              {assets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.id} — {a.name} ({a.assetType})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[12px] font-semibold text-slate-600 mb-1">
                Work Order
              </label>
              <select
                value={workOrderId}
                onChange={(e) => setWorkOrderId(e.target.value)}
                className="w-full min-h-[44px] px-2.5 rounded-xl border border-slate-200 bg-white text-[12.5px] text-[#172033]"
              >
                <option value="">None</option>
                {workOrders.map((wo) => (
                  <option key={wo.id} value={wo.id}>
                    {wo.id}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-slate-600 mb-1">
                Field Survey
              </label>
              <select
                value={surveyId}
                onChange={(e) => setSurveyId(e.target.value)}
                className="w-full min-h-[44px] px-2.5 rounded-xl border border-slate-200 bg-white text-[12.5px] text-[#172033]"
              >
                <option value="">None</option>
                {surveyList.map((sv) => (
                  <option key={sv.id} value={sv.id}>
                    {sv.id}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-slate-600 mb-1">
              Observation / Photo Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., NAP pole mount label verified intact; feeder duct seal Dry..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-[13.5px] text-[#172033]"
            />
          </div>
        </div>

        {/* Explicit Geotag Transparency + Manual Override Map Preview */}
        <div className="pt-2 border-t border-slate-100 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[12.5px] font-bold text-[#172033]">Geotag Location Preview</p>
              <p className="text-[11px] text-slate-500">
                Source: <span className="font-semibold text-[#172033]">{currentMeta.gpsSource}</span>
                {currentMeta.accuracyMeters !== null && ` • ±${currentMeta.accuracyMeters} m`}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={refreshGps}
                className="min-h-[36px] px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11.5px] font-semibold flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" /> GPS
              </button>
              <button
                type="button"
                onClick={() => {
                  setManualPinMode((v) => !v);
                  if (manualPinMode && manualCoordOverride) setManualCoordOverride(null);
                }}
                className={`min-h-[36px] px-2.5 py-1 rounded-lg text-[11.5px] font-semibold flex items-center gap-1 border ${
                  manualPinMode || manualCoordOverride
                    ? 'bg-[#74158C] text-white border-[#74158C]'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                <Crosshair className="w-3.5 h-3.5" /> {manualCoordOverride ? 'Clear Pin' : 'Manual Pin'}
              </button>
            </div>
          </div>

          {currentMeta.gpsSource === 'Unavailable' && (
            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11.5px] flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                GPS fix is currently unavailable. Photos will record{' '}
                <strong>GPS Unavailable</strong> rather than fabricating coordinates unless you tap{' '}
                <strong>Manual Pin</strong> and select the location on the map.
              </span>
            </div>
          )}

          <div className="h-44 rounded-xl overflow-hidden border border-slate-200 relative">
            <MobileOmanMap
              assets={assets}
              selectedAssetId={assetId}
              gpsPoint={
                currentGps.latitude !== null && currentGps.longitude !== null
                  ? [currentGps.latitude, currentGps.longitude]
                  : null
              }
              gpsAccuracyM={currentGps.accuracyMeters}
              draftPin={manualCoordOverride || pinLocation}
              isOnline={isOnline}
              center={pinLocation || [23.6372, 58.1942]}
              zoom={15}
              compact
              interactiveTap={manualPinMode}
              onTapMapCoord={(lat: number, lng: number) => {
                if (!manualPinMode) return;
                setManualCoordOverride([Number(lat.toFixed(6)), Number(lng.toFixed(6))]);
                setManualPinMode(false);
                pushToast({
                  type: 'info',
                  title: 'Manual Pin Set',
                  message: `${lat.toFixed(5)}, ${lng.toFixed(5)} marked as Manual Pin.`,
                });
              }}
            />
            {manualPinMode && (
              <div className="absolute bottom-2 left-2 right-2 bg-[#74158C] text-white text-[11.5px] font-semibold px-3 py-1.5 rounded-lg text-center shadow">
                Tap map to set manual photograph geotag pin
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Staged Review Queue */}
      {stagedPhotos.length > 0 && (
        <div className="bg-white border border-[#74158C]/30 rounded-2xl p-4 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-[14px] font-bold text-[#172033]">
              Review Before Saving ({stagedPhotos.length})
            </h3>
            <button
              type="button"
              onClick={() => setStagedPhotos([])}
              className="text-[12px] font-semibold text-red-600 flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Clear Batch
            </button>
          </div>
          <div className="space-y-2.5">
            {stagedPhotos.map((photo) => (
              <div
                key={photo.id}
                className="flex gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200"
              >
                <img
                  src={photo.imageDataUrl}
                  alt={photo.category}
                  className="w-20 h-20 object-cover rounded-lg border border-slate-200 shrink-0"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[12px] font-bold text-[#74158C] truncate">
                      {photo.category}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setStagedPhotos((prev) => prev.filter((item) => item.id !== photo.id))
                      }
                      aria-label="Remove staged photo"
                      className="p-1 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-[11.5px] text-slate-600 line-clamp-2">{photo.description}</p>
                  <div className="flex flex-wrap items-center gap-2 text-[10.5px] text-slate-500">
                    <span className="flex items-center gap-0.5">
                      <MapPin className="w-3 h-3" />
                      {photo.latitude !== null && photo.longitude !== null
                        ? `${photo.latitude.toFixed(4)}, ${photo.longitude.toFixed(4)} (${photo.gpsSource})`
                        : 'GPS Unavailable'}
                    </span>
                    <span>• {photo.capturedAt}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Existing Saved Evidence Library */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-[#009CA6]" />
            <h3 className="text-[14px] font-bold text-[#172033]">
              Evidence Repository ({evidences.length})
            </h3>
          </div>
          <span className="text-[11px] text-slate-500">
            {isOnline ? 'Online Mode' : 'Saved Offline'}
          </span>
        </div>

        <div className="space-y-2.5">
          {evidences.map((ev) => (
            <div
              key={ev.id}
              className="flex gap-3 p-2.5 rounded-xl border border-slate-200 bg-slate-50/70"
            >
              <img
                src={ev.imageDataUrl}
                alt={ev.description}
                className="w-16 h-16 object-cover rounded-lg border border-slate-200 shrink-0"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-bold text-[#172033] truncate">
                    {ev.category}
                  </span>
                  <FieldStatusPill status={ev.syncStatus} />
                </div>
                <p className="text-[11.5px] text-slate-600 line-clamp-2">{ev.description}</p>
                <div className="flex flex-wrap items-center gap-2 text-[10.5px] text-slate-500">
                  {ev.assetId && <span className="font-semibold text-[#74158C]">{ev.assetId}</span>}
                  {ev.workOrderId && <span>• {ev.workOrderId}</span>}
                  <span>
                    •{' '}
                    {ev.latitude !== null && ev.longitude !== null
                      ? `${ev.latitude.toFixed(4)}, ${ev.longitude.toFixed(4)} (${ev.gpsSource})`
                      : 'GPS Unavailable'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sticky Save Footer */}
      <div className="sticky bottom-20 z-20 pt-2">
        <button
          type="button"
          onClick={handleSaveEvidenceBatch}
          className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-gradient-to-r from-[#74158C] via-[#AD008B] to-[#009CA6] text-white text-[14.5px] font-bold shadow-lg flex items-center justify-center gap-2"
        >
          {stagedPhotos.length > 0 ? (
            <>
              <CheckCircle2 className="w-5 h-5" />
              Save {stagedPhotos.length} Evidence Photo{stagedPhotos.length > 1 ? 's' : ''}{' '}
              {isOnline ? '& Queue Sync' : 'Offline'}
            </>
          ) : (
            <>
              <Save className="w-5 h-5" /> Capture or Stage a Photo First
            </>
          )}
        </button>
      </div>
    </div>
  );
}
