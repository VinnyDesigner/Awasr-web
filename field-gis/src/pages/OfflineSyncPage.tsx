import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CloudOff,
  Download,
  GitMerge,
  HardDrive,
  Layers,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UploadCloud,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useFieldStore } from '../store/useFieldStore';
import { FieldStatusPill } from '../components/MobileUI';

export default function OfflineSyncPage() {
  const {
    isOnline,
    setOnline,
    offlinePacks,
    toggleDownloadMapPack,
    removeMapPack,
    syncQueue,
    conflicts,
    lastSuccessfulSync,
    syncingNow,
    storageFullSim,
    setStorageFullSim,
    simulateSyncFailureNext,
    setSimulateSyncFailureNext,
    runSynchronization,
    resolveConflict,
    pushToast,
  } = useFieldStore();

  const [activeTab, setActiveTab] = useState<'queue' | 'maps' | 'conflicts'>('queue');
  const [downloadingPackId, setDownloadingPackId] = useState<string | null>(null);
  const [downloadProgress, setDownloadProgress] = useState(0);

  const pendingItems = syncQueue.filter((q) => q.syncStatus === 'Pending Sync');
  const failedItems = syncQueue.filter((q) => q.syncStatus === 'Sync Failed');
  const syncedItems = syncQueue.filter((q) => q.syncStatus === 'Synced');
  const unresolvedConflicts = conflicts.filter((c) => c.resolution === 'Unresolved');

  const downloadedMb = offlinePacks
    .filter((p) => p.downloaded)
    .reduce((acc, p) => acc + p.sizeMb, 0);
  const totalQuotaMb = 500;
  const effectiveUsedMb = storageFullSim ? 496 : downloadedMb + 18;
  const usagePct = Math.min(100, Math.round((effectiveUsedMb / totalQuotaMb) * 100));

  const handleDownloadPack = (packId: string, name: string) => {
    if (storageFullSim) {
      pushToast({
        type: 'error',
        title: 'Offline Storage Full',
        message: 'Insufficient device space to download offline area. Remove old packs first.',
      });
      return;
    }
    if (!isOnline) {
      pushToast({
        type: 'warning',
        title: 'Device Offline',
        message: 'Restore connectivity to download or update offline basemap extents.',
      });
      return;
    }
    setDownloadingPackId(packId);
    setDownloadProgress(15);
    const t1 = setTimeout(() => setDownloadProgress(58), 250);
    const t2 = setTimeout(() => {
      setDownloadProgress(100);
      toggleDownloadMapPack(packId);
      setDownloadingPackId(null);
      setDownloadProgress(0);
      pushToast({
        type: 'success',
        title: 'Offline Area Ready',
        message: `${name} vector & asset bundle cached for offline field use.`,
      });
    }, 650);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  };

  return (
    <div className="p-4 space-y-4 pb-20">
      {/* Top Connectivity & Sync Summary Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              {isOnline ? (
                <Wifi className="w-4 h-4 text-[#16A34A]" />
              ) : (
                <WifiOff className="w-4 h-4 text-amber-600" />
              )}
              <span className="text-[14px] font-bold text-[#172033]">
                {isOnline ? 'Connected to Enterprise Sync' : 'Offline Demonstration Mode'}
              </span>
            </div>
            <p className="text-[11.5px] text-slate-500 mt-0.5">
              Last successful sync: <strong className="text-slate-700">{lastSuccessfulSync}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOnline(!isOnline)}
            className={`min-h-[38px] px-3 py-1.5 rounded-xl text-[12px] font-semibold border ${
              isOnline
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}
          >
            {isOnline ? 'Go Offline' : 'Reconnect'}
          </button>
        </div>

        {/* Summary Counters */}
        <div className="grid grid-cols-3 gap-2">
          <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200">
            <p className="text-[10.5px] font-semibold text-amber-700">Pending Sync</p>
            <p className="text-[20px] font-bold text-amber-900 leading-tight mt-0.5">
              {pendingItems.length}
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-red-50 border border-red-200">
            <p className="text-[10.5px] font-semibold text-red-700">Failed / Conflicts</p>
            <p className="text-[20px] font-bold text-red-900 leading-tight mt-0.5">
              {failedItems.length + unresolvedConflicts.length}
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
            <p className="text-[10.5px] font-semibold text-emerald-700">Synced</p>
            <p className="text-[20px] font-bold text-emerald-900 leading-tight mt-0.5">
              {syncedItems.length}
            </p>
          </div>
        </div>

        {/* Primary Sync Controls */}
        <div className="flex gap-2">
          <button
            type="button"
            disabled={syncingNow}
            onClick={() => runSynchronization(false)}
            className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#74158C] via-[#AD008B] to-[#009CA6] text-white text-[13.5px] font-bold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${syncingNow ? 'animate-spin' : ''}`} />
            {syncingNow ? 'Synchronizing Records...' : 'Sync Now'}
          </button>
          {failedItems.length > 0 && (
            <button
              type="button"
              disabled={syncingNow}
              onClick={() => runSynchronization(true)}
              className="min-h-[46px] px-3.5 py-2.5 rounded-xl bg-red-50 text-red-700 border border-red-200 text-[12.5px] font-bold"
            >
              Retry Failed ({failedItems.length})
            </button>
          )}
        </div>

        {/* Simulation Edge-State Toggles for Verification */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-3 text-[11.5px] text-slate-600">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={simulateSyncFailureNext}
              onChange={(e) => setSimulateSyncFailureNext(e.target.checked)}
              className="rounded accent-[#DC2626]"
            />
            Simulate partial sync error next
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={storageFullSim}
              onChange={(e) => setStorageFullSim(e.target.checked)}
              className="rounded accent-[#D97706]"
            />
            Simulate offline storage full
          </label>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="grid grid-cols-3 gap-1.5 bg-slate-200/70 p-1 rounded-2xl">
        <button
          type="button"
          onClick={() => setActiveTab('queue')}
          className={`min-h-[40px] rounded-xl text-[12.5px] font-bold transition-colors ${
            activeTab === 'queue' ? 'bg-white text-[#74158C] shadow-sm' : 'text-slate-600'
          }`}
        >
          Sync Queue ({syncQueue.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('maps')}
          className={`min-h-[40px] rounded-xl text-[12.5px] font-bold transition-colors ${
            activeTab === 'maps' ? 'bg-white text-[#74158C] shadow-sm' : 'text-slate-600'
          }`}
        >
          Offline Maps ({offlinePacks.filter((p) => p.downloaded).length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('conflicts')}
          className={`min-h-[40px] rounded-xl text-[12.5px] font-bold transition-colors flex items-center justify-center gap-1 ${
            activeTab === 'conflicts' ? 'bg-white text-[#74158C] shadow-sm' : 'text-slate-600'
          }`}
        >
          Conflicts
          {unresolvedConflicts.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] leading-none">
              {unresolvedConflicts.length}
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: SYNCHRONIZATION QUEUE */}
      {activeTab === 'queue' && (
        <div className="space-y-2.5">
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-[11.5px] flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
            <span>
              <strong>Lifecycle Separation:</strong> Synchronization upload status (Synced / Pending
              Sync) is tracked separately from Business QA Approval status (Submitted / Under QA
              Review / Approved). Synced records await office GIS QA review.
            </span>
          </div>

          {syncQueue.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-[#16A34A] mx-auto" />
              <p className="text-[14px] font-bold text-[#172033]">Queue Empty</p>
              <p className="text-[12px] text-slate-500">
                All local field inspections, photos, and assets are synchronized.
              </p>
            </div>
          ) : (
            syncQueue.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-sm space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <UploadCloud className="w-3.5 h-3.5 text-[#74158C] shrink-0" />
                      <span className="text-[11px] font-bold uppercase tracking-wide text-[#74158C]">
                        {item.kind}
                      </span>
                    </div>
                    <p className="text-[13.5px] font-bold text-[#172033] mt-0.5 truncate">
                      {item.title}
                    </p>
                    <p className="text-[11.5px] text-slate-500">
                      Record: <strong className="text-slate-700">{item.recordId}</strong>
                      {item.tempLocalId && (
                        <span className="ml-1 text-purple-700">(Temp: {item.tempLocalId})</span>
                      )}{' '}
                      • {item.createdAt}
                    </p>
                  </div>
                </div>

                <p className="text-[12px] text-slate-600 bg-slate-50 rounded-xl px-2.5 py-2 border border-slate-100">
                  {item.payloadSummary}
                </p>

                {item.errorDetail && (
                  <div className="p-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[11.5px] flex items-start gap-1.5">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{item.errorDetail}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10.5px] font-semibold text-slate-500">Sync:</span>
                    <FieldStatusPill status={item.syncStatus} />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10.5px] font-semibold text-slate-500">QA:</span>
                    <FieldStatusPill status={item.approvalStatus} />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 2: OFFLINE MAPS */}
      {activeTab === 'maps' && (
        <div className="space-y-3">
          {/* Storage Usage Meter */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-[#009CA6]" />
                <span className="text-[13.5px] font-bold text-[#172033]">
                  Offline Cache Storage
                </span>
              </div>
              <span
                className={`text-[12px] font-bold ${
                  usagePct >= 90 ? 'text-red-600' : 'text-slate-700'
                }`}
              >
                {effectiveUsedMb} MB / {totalQuotaMb} MB ({usagePct}%)
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  usagePct >= 90
                    ? 'bg-red-600'
                    : 'bg-gradient-to-r from-[#009CA6] to-[#74158C]'
                }`}
                style={{ width: `${usagePct}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Offline map packages store bundled synthetic Oman network layers and authorized Esri
              offline extracts inside browser IndexedDB (demonstration store). Third-party public
              tiles restricted against caching are never scraped offline.
            </p>
          </div>

          {offlinePacks.map((pack) => {
            const isDownloading = downloadingPackId === pack.id;
            return (
              <div
                key={pack.id}
                className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-[#74158C]" />
                      <h3 className="text-[14px] font-bold text-[#172033]">{pack.name}</h3>
                    </div>
                    <p className="text-[11.5px] text-slate-500 mt-0.5">
                      {pack.governorate} • {pack.extentLabel}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                      pack.downloaded
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    {pack.downloaded ? 'Downloaded' : 'Available'}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {pack.includedLayers.map((lyr) => (
                    <span
                      key={lyr}
                      className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-[10.5px] font-medium"
                    >
                      {lyr}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between text-[11.5px] text-slate-500 pt-1">
                  <span>
                    Size: <strong className="text-slate-700">{pack.sizeMb} MB</strong> •{' '}
                    {pack.assetCount} assets
                  </span>
                  <span>Updated: {pack.lastUpdated}</span>
                </div>

                {isDownloading && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-semibold text-[#74158C]">
                      <span>Downloading mobile map package...</span>
                      <span>{downloadProgress}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-[#009CA6] transition-all duration-200"
                        style={{ width: `${downloadProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="flex gap-2 pt-1">
                  {pack.downloaded ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleDownloadPack(pack.id, pack.name)}
                        className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-slate-100 text-[#172033] text-[12.5px] font-semibold flex items-center justify-center gap-1.5"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Update Area
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          removeMapPack(pack.id);
                          pushToast({
                            type: 'info',
                            title: 'Offline Area Removed',
                            message: `${pack.name} removed (${pack.sizeMb} MB freed).`,
                          });
                        }}
                        className="min-h-[42px] px-3 py-2 rounded-xl bg-red-50 text-red-700 border border-red-200 text-[12.5px] font-semibold flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled={isDownloading}
                      onClick={() => handleDownloadPack(pack.id, pack.name)}
                      className="flex-1 min-h-[44px] px-3 py-2 rounded-xl bg-[#009CA6] text-white text-[13px] font-bold flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-4 h-4" /> Download ({pack.sizeMb} MB)
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: CONFLICT RESOLUTION */}
      {activeTab === 'conflicts' && (
        <div className="space-y-3">
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11.5px] flex items-start gap-2">
            <CloudOff className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              <strong>No Silent Overwrites:</strong> When an authoritative enterprise GIS asset is
              modified on the server while you were working offline, review both versions and choose
              an authorized resolution path.
            </span>
          </div>

          {conflicts.map((cnf) => (
            <div
              key={cnf.id}
              className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <GitMerge className="w-4 h-4 text-[#AD008B]" />
                    <span className="text-[12px] font-bold text-[#AD008B]">{cnf.id}</span>
                  </div>
                  <h3 className="text-[14px] font-bold text-[#172033] mt-0.5">
                    {cnf.assetId} — {cnf.assetName}
                  </h3>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${
                    cnf.resolution === 'Unresolved'
                      ? 'bg-red-50 text-red-700 border-red-200'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  }`}
                >
                  {cnf.resolution}
                </span>
              </div>

              <p className="text-[12px] text-slate-600">{cnf.explanation}</p>

              <div className="text-[11px] flex items-center justify-between text-slate-500 bg-slate-50 rounded-xl px-3 py-2">
                <span>Local: {cnf.localVersion}</span>
                <span>Server: {cnf.serverVersion}</span>
              </div>

              <div className="space-y-2">
                {cnf.changedFields.map((cf) => (
                  <div
                    key={cf.field}
                    className="rounded-xl border border-slate-200 overflow-hidden text-[12px]"
                  >
                    <div className="bg-slate-100 px-3 py-1 font-bold text-[#172033]">{cf.field}</div>
                    <div className="grid grid-cols-2 divide-x divide-slate-200">
                      <div className="p-2.5 bg-purple-50/40">
                        <span className="block text-[10px] font-bold uppercase text-[#74158C]">
                          Local Field Draft
                        </span>
                        <span className="text-[#172033] font-medium">{cf.localValue}</span>
                      </div>
                      <div className="p-2.5 bg-teal-50/40">
                        <span className="block text-[10px] font-bold uppercase text-[#009CA6]">
                          Server Version
                        </span>
                        <span className="text-[#172033] font-medium">{cf.serverValue}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => resolveConflict(cnf.id, 'local')}
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-[#74158C] text-white text-[12.5px] font-bold"
                >
                  Preserve Local Draft & Queue Review
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => resolveConflict(cnf.id, 'server')}
                    className="min-h-[42px] px-3 py-2 rounded-xl bg-teal-50 text-[#009CA6] border border-teal-200 text-[12px] font-bold"
                  >
                    Accept Server Version
                  </button>
                  <button
                    type="button"
                    onClick={() => resolveConflict(cnf.id, 'escalate')}
                    className="min-h-[42px] px-3 py-2 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-[12px] font-bold"
                  >
                    Submit for Admin Review
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
