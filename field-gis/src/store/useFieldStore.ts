import { create } from 'zustand';
import {
  FieldAssetRecord,
  FieldWorkOrder,
  OfflineMapPack,
  SyncQueueItem,
  SyncConflictRecord,
  FieldSurveyRecord,
  GeotaggedEvidence,
  AsBuiltCollectionRecord,
  BusinessWorkflowStatus,
} from '../contracts/sharedApiContract';
import {
  SHARED_ASSETS,
  INITIAL_WORK_ORDERS,
  INITIAL_OFFLINE_MAP_PACKS,
  INITIAL_CONFLICTS,
  INITIAL_SURVEYS,
  INITIAL_EVIDENCE,
} from '../data/fieldDataset';
import { idbGet, idbSet, idbClearAll } from '../services/indexedDbStorage';
import { GpsSimulatorMode, GpsFix } from '../services/deviceAdapters';

export interface MobileToast {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  title: string;
  message?: string;
}

export interface AuditTrailItem {
  id: string;
  timestamp: string;
  action: string;
  actor: string;
}

interface FieldStoreState {
  hydrated: boolean;
  hydrateFromIdb: () => Promise<void>;

  // Auth & Security
  isAuthenticated: boolean;
  hasAuthorizedOfflineSession: boolean;
  sessionExpired: boolean;
  engineerName: string;
  engineerId: string;
  operatingRegion: string;
  role: 'Field Engineer' | 'Surveyor' | 'QA Inspector';
  loginSuccess: () => void;
  logout: (expired?: boolean) => void;

  // Device & Simulation Conditions
  isOnline: boolean;
  setOnline: (online: boolean) => void;
  gpsMode: GpsSimulatorMode;
  setGpsMode: (mode: GpsSimulatorMode) => void;
  gpsAccuracyThresholdM: number;
  setGpsAccuracyThresholdM: (m: number) => void;
  currentGps: GpsFix;
  setCurrentGps: (fix: GpsFix) => void;
  storageFullSim: boolean;
  setStorageFullSim: (full: boolean) => void;
  simulateSyncFailureNext: boolean;
  setSimulateSyncFailureNext: (fail: boolean) => void;
  outdoorHighContrast: boolean;
  setOutdoorHighContrast: (v: boolean) => void;
  autoSyncOnReconnect: boolean;
  setAutoSyncOnReconnect: (v: boolean) => void;
  deviceFrameEnabled: boolean;
  setDeviceFrameEnabled: (v: boolean) => void;

  // Sheets & Toasts
  captureSheetOpen: boolean;
  setCaptureSheetOpen: (open: boolean) => void;
  moreSheetOpen: boolean;
  setMoreSheetOpen: (open: boolean) => void;
  toasts: MobileToast[];
  pushToast: (t: Omit<MobileToast, 'id'>) => void;
  dismissToast: (id: string) => void;

  // Shared Geospatial & Field Datasets
  assets: FieldAssetRecord[];
  workOrders: FieldWorkOrder[];
  surveys: Record<string, FieldSurveyRecord>;
  asBuilts: AsBuiltCollectionRecord[];
  evidences: GeotaggedEvidence[];
  offlinePacks: OfflineMapPack[];
  syncQueue: SyncQueueItem[];
  conflicts: SyncConflictRecord[];
  lastSuccessfulSync: string;
  syncingNow: boolean;
  auditEvents: AuditTrailItem[];

  // Actions
  startWorkOrder: (woId: string) => void;
  saveWorkOrderProgress: (woId: string, status?: BusinessWorkflowStatus, notes?: string) => void;
  submitAssetVerification: (
    assetId: string,
    patch: Partial<FieldAssetRecord>,
    submitForQa: boolean,
    workOrderId?: string
  ) => void;
  captureNewAsset: (asset: FieldAssetRecord, submitForReview: boolean) => void;
  saveSurvey: (survey: FieldSurveyRecord, submit: boolean) => void;
  saveAsBuilt: (record: AsBuiltCollectionRecord, submitForQa: boolean) => void;
  addEvidence: (evidence: GeotaggedEvidence) => void;
  toggleDownloadMapPack: (packId: string) => void;
  removeMapPack: (packId: string) => void;
  runSynchronization: (retryOnly?: boolean) => Promise<void>;
  resolveConflict: (conflictId: string, choice: 'local' | 'server' | 'escalate') => void;
  resetAllDemoData: () => Promise<void>;
}

const PERSIST_KEY = 'awasr_field_gis_state_v1';

const nowTime = () =>
  new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const nowStamp = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

function persistSnapshot(state: FieldStoreState) {
  const payload = {
    isAuthenticated: state.isAuthenticated,
    hasAuthorizedOfflineSession: state.hasAuthorizedOfflineSession,
    assets: state.assets,
    workOrders: state.workOrders,
    surveys: state.surveys,
    asBuilts: state.asBuilts,
    evidences: state.evidences,
    offlinePacks: state.offlinePacks,
    syncQueue: state.syncQueue,
    conflicts: state.conflicts,
    lastSuccessfulSync: state.lastSuccessfulSync,
    auditEvents: state.auditEvents,
  };
  void idbSet(PERSIST_KEY, payload);
}

export const useFieldStore = create<FieldStoreState>((set, get) => ({
  hydrated: false,
  hydrateFromIdb: async () => {
    const saved = await idbGet<Partial<FieldStoreState>>(PERSIST_KEY);
    if (saved) {
      set({
        ...saved,
        hydrated: true,
      });
    } else {
      set({ hydrated: true });
    }
  },

  isAuthenticated: true,
  hasAuthorizedOfflineSession: true,
  sessionExpired: false,
  engineerName: 'Salim Al-Harthy',
  engineerId: 'Field Engineer 01',
  operatingRegion: 'Seeb, Muscat Governorate',
  role: 'Field Engineer',

  loginSuccess: () => {
    set((s) => {
      const next = {
        ...s,
        isAuthenticated: true,
        hasAuthorizedOfflineSession: true,
        sessionExpired: false,
        auditEvents: [
          {
            id: `AUD-${Date.now()}`,
            timestamp: nowStamp(),
            action: 'Authenticated via Enterprise SSO + MFA',
            actor: s.engineerName,
          },
          ...s.auditEvents,
        ],
      };
      persistSnapshot(next);
      return next;
    });
  },

  logout: (expired = false) =>
    set({
      isAuthenticated: false,
      hasAuthorizedOfflineSession: expired ? true : false,
      sessionExpired: expired,
      moreSheetOpen: false,
    }),

  isOnline: true,
  setOnline: (online) => {
    set({ isOnline: online });
    if (online && get().autoSyncOnReconnect && get().syncQueue.length > 0) {
      get().pushToast({
        type: 'info',
        title: 'Connectivity Restored',
        message: `${get().syncQueue.length} pending item(s) ready for synchronization.`,
      });
    }
  },
  gpsMode: 'device-or-sim',
  setGpsMode: (mode) => set({ gpsMode: mode }),
  gpsAccuracyThresholdM: 5,
  setGpsAccuracyThresholdM: (m) => set({ gpsAccuracyThresholdM: m }),
  currentGps: {
    latitude: 23.6372,
    longitude: 58.1942,
    accuracyMeters: 1.4,
    source: 'Simulated Oman GPS',
    timestamp: '10:30:00',
    message: 'Simulated Oman Field GPS fix (±1.4m)',
  },
  setCurrentGps: (fix) => set({ currentGps: fix }),
  storageFullSim: false,
  setStorageFullSim: (v) => set({ storageFullSim: v }),
  simulateSyncFailureNext: false,
  setSimulateSyncFailureNext: (v) => set({ simulateSyncFailureNext: v }),
  outdoorHighContrast: false,
  setOutdoorHighContrast: (v) => set({ outdoorHighContrast: v }),
  autoSyncOnReconnect: true,
  setAutoSyncOnReconnect: (v) => set({ autoSyncOnReconnect: v }),
  deviceFrameEnabled: true,
  setDeviceFrameEnabled: (v) => set({ deviceFrameEnabled: v }),

  captureSheetOpen: false,
  setCaptureSheetOpen: (open) => set({ captureSheetOpen: open }),
  moreSheetOpen: false,
  setMoreSheetOpen: (open) => set({ moreSheetOpen: open }),

  toasts: [],
  pushToast: (t) => {
    const id = `T-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    set((s) => ({ toasts: [...s.toasts, { ...t, id }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) }));
    }, 3600);
  },
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })),

  assets: SHARED_ASSETS,
  workOrders: INITIAL_WORK_ORDERS,
  surveys: INITIAL_SURVEYS,
  asBuilts: [],
  evidences: INITIAL_EVIDENCE,
  offlinePacks: INITIAL_OFFLINE_MAP_PACKS,
  syncQueue: [],
  conflicts: INITIAL_CONFLICTS,
  lastSuccessfulSync: '2026-12-17 09:45',
  syncingNow: false,
  auditEvents: [
    {
      id: 'AUD-INIT-1',
      timestamp: '2026-12-17 07:45',
      action: 'Downloaded Work Order WO-2026-0148 & Seeb Offline Pack',
      actor: 'Salim Al-Harthy',
    },
  ],

  startWorkOrder: (woId) => {
    set((s) => {
      const workOrders = s.workOrders.map((wo) =>
        wo.id === woId
          ? {
              ...wo,
              businessStatus: 'In Progress' as BusinessWorkflowStatus,
              syncStatus: s.isOnline ? ('Synced' as const) : ('Pending Sync' as const),
              history: [
                { timestamp: nowStamp(), actor: s.engineerName, action: 'Transitioned Assigned -> In Progress' },
                ...wo.history,
              ],
            }
          : wo
      );
      const syncQueue = s.isOnline
        ? s.syncQueue
        : [
            {
              id: `SQ-${Date.now()}`,
              kind: 'Task Status Update' as const,
              recordId: woId,
              title: `${woId} started in field`,
              createdAt: nowTime(),
              syncStatus: 'Pending Sync' as const,
              approvalStatus: 'In Progress' as const,
              payloadSummary: 'Business Status -> In Progress',
            },
            ...s.syncQueue,
          ];
      const next = { ...s, workOrders, syncQueue };
      persistSnapshot(next);
      return next;
    });
  },

  saveWorkOrderProgress: (woId, status, notes) => {
    set((s) => {
      const workOrders = s.workOrders.map((wo) =>
        wo.id === woId
          ? {
              ...wo,
              businessStatus: status || wo.businessStatus,
              syncStatus: 'Pending Sync' as const,
              history: [
                {
                  timestamp: nowStamp(),
                  actor: s.engineerName,
                  action: notes || `Saved progress (${status || wo.businessStatus})`,
                },
                ...wo.history,
              ],
            }
          : wo
      );
      const next = { ...s, workOrders };
      persistSnapshot(next);
      return next;
    });
  },

  submitAssetVerification: (assetId, patch, submitForQa, workOrderId) => {
    set((s) => {
      if (s.storageFullSim) {
        return s;
      }
      // Never directly overwrite authoritative Verified GIS status from mobile; mark Pending QA
      const assets = s.assets.map((a) =>
        a.id === assetId
          ? {
              ...a,
              ...patch,
              verificationStatus: submitForQa ? ('Pending QA' as const) : a.verificationStatus,
              lastVerifiedDate: nowStamp().slice(0, 10),
            }
          : a
      );

      const workOrders = workOrderId
        ? s.workOrders.map((wo) =>
            wo.id === workOrderId
              ? {
                  ...wo,
                  businessStatus: submitForQa ? ('Submitted' as const) : ('In Progress' as const),
                  syncStatus: 'Pending Sync' as const,
                  history: [
                    {
                      timestamp: nowStamp(),
                      actor: s.engineerName,
                      action: submitForQa
                        ? `Submitted ${assetId} verification for Office QA`
                        : `Saved offline verification draft for ${assetId}`,
                    },
                    ...wo.history,
                  ],
                }
              : wo
          )
        : s.workOrders;

      const queueItem: SyncQueueItem = {
        id: `SQ-${Date.now()}`,
        kind: 'Asset Verification',
        recordId: assetId,
        title: `Verify ${assetId}`,
        createdAt: nowTime(),
        syncStatus: 'Pending Sync',
        approvalStatus: submitForQa ? 'Under QA Review' : 'Draft',
        payloadSummary: `Condition: ${patch.condition || 'Good'} • Queued for Enterprise GIS QA`,
      };

      const next = {
        ...s,
        assets,
        workOrders,
        syncQueue: [queueItem, ...s.syncQueue],
        auditEvents: [
          {
            id: `AUD-${Date.now()}`,
            timestamp: nowStamp(),
            action: `${submitForQa ? 'Submitted' : 'Saved draft'} verification for ${assetId}`,
            actor: s.engineerName,
          },
          ...s.auditEvents,
        ],
      };
      persistSnapshot(next);
      return next;
    });
  },

  captureNewAsset: (asset, submitForReview) => {
    set((s) => {
      const assets = [asset, ...s.assets];
      const queueItem: SyncQueueItem = {
        id: `SQ-${Date.now()}`,
        kind: 'New Asset Capture',
        recordId: asset.id,
        tempLocalId: asset.tempLocalId,
        title: `${asset.assetType}: ${asset.name}`,
        createdAt: nowTime(),
        syncStatus: 'Pending Sync',
        approvalStatus: submitForReview ? 'Under QA Review' : 'Draft',
        payloadSummary: `Temp ID ${asset.tempLocalId || asset.id} • Awaiting sync & QA reconciliation`,
      };
      const next = {
        ...s,
        assets,
        syncQueue: [queueItem, ...s.syncQueue],
        auditEvents: [
          {
            id: `AUD-${Date.now()}`,
            timestamp: nowStamp(),
            action: `Captured new ${asset.assetType} (${asset.tempLocalId || asset.id})`,
            actor: s.engineerName,
          },
          ...s.auditEvents,
        ],
      };
      persistSnapshot(next);
      return next;
    });
  },

  saveSurvey: (survey, submit) => {
    set((s) => {
      const updatedSurvey: FieldSurveyRecord = {
        ...survey,
        businessStatus: submit ? 'Submitted' : 'Draft',
        syncStatus: 'Pending Sync',
        lastAutoSaved: nowTime(),
      };
      const workOrders = s.workOrders.map((wo) =>
        wo.surveyId === survey.id
          ? {
              ...wo,
              businessStatus: submit ? ('Submitted' as const) : ('In Progress' as const),
              syncStatus: 'Pending Sync' as const,
            }
          : wo
      );
      const syncQueue = submit
        ? [
            {
              id: `SQ-${Date.now()}`,
              kind: 'Field Survey' as const,
              recordId: survey.id,
              title: `Survey ${survey.id} (${survey.surveyType})`,
              createdAt: nowTime(),
              syncStatus: 'Pending Sync' as const,
              approvalStatus: 'Under QA Review' as const,
              payloadSummary: `${Object.keys(survey.answers).length} responses captured`,
            },
            ...s.syncQueue.filter((q) => q.recordId !== survey.id),
          ]
        : s.syncQueue;

      const next = {
        ...s,
        surveys: { ...s.surveys, [survey.id]: updatedSurvey },
        workOrders,
        syncQueue,
      };
      persistSnapshot(next);
      return next;
    });
  },

  saveAsBuilt: (record, submitForQa) => {
    set((s) => {
      const nextRecord: AsBuiltCollectionRecord = {
        ...record,
        syncStatus: 'Pending Sync',
        approvalStatus: submitForQa ? 'Under QA Review' : 'Draft',
      };
      const queueItem: SyncQueueItem = {
        id: `SQ-${Date.now()}`,
        kind: 'As-Built Collection',
        recordId: record.id,
        title: `As-Built ${record.assetOrRouteType} (${record.installedLengthMeters}m)`,
        createdAt: nowTime(),
        syncStatus: 'Pending Sync',
        approvalStatus: submitForQa ? 'Under QA Review' : 'Draft',
        payloadSummary: `${record.coordinates.length} vertices • Project ${record.projectId}`,
      };
      const next = {
        ...s,
        asBuilts: [nextRecord, ...s.asBuilts],
        syncQueue: [queueItem, ...s.syncQueue],
      };
      persistSnapshot(next);
      return next;
    });
  },

  addEvidence: (evidence) => {
    set((s) => {
      const queueItem: SyncQueueItem = {
        id: `SQ-${Date.now()}`,
        kind: 'Evidence Photo',
        recordId: evidence.id,
        title: `Photo: ${evidence.category} (${evidence.assetId || evidence.surveyId || 'Field'})`,
        createdAt: nowTime(),
        syncStatus: 'Pending Sync',
        approvalStatus: 'Submitted',
        payloadSummary: `${evidence.gpsSource} • ${evidence.capturedAt}`,
      };
      const next = {
        ...s,
        evidences: [evidence, ...s.evidences],
        syncQueue: [queueItem, ...s.syncQueue],
      };
      persistSnapshot(next);
      return next;
    });
  },

  toggleDownloadMapPack: (packId) => {
    set((s) => {
      if (s.storageFullSim) return s;
      const offlinePacks = s.offlinePacks.map((p) =>
        p.id === packId ? { ...p, downloaded: true, lastUpdated: nowStamp() } : p
      );
      const next = { ...s, offlinePacks };
      persistSnapshot(next);
      return next;
    });
  },

  removeMapPack: (packId) => {
    set((s) => {
      const offlinePacks = s.offlinePacks.map((p) =>
        p.id === packId ? { ...p, downloaded: false } : p
      );
      const next = { ...s, offlinePacks };
      persistSnapshot(next);
      return next;
    });
  },

  runSynchronization: async (retryOnly = false) => {
    const state = get();
    if (!state.isOnline) {
      state.pushToast({
        type: 'error',
        title: 'Offline — Cannot Synchronize',
        message: 'Records remain safely stored in local IndexedDB queue until network returns.',
      });
      return;
    }

    set({ syncingNow: true });
    await new Promise((r) => setTimeout(r, 950));

    set((s) => {
      // Optional simulated failure mode for testing error & retry states
      if (s.simulateSyncFailureNext && !retryOnly) {
        const failedQueue = s.syncQueue.map((item, idx) =>
          idx === 0
            ? {
                ...item,
                syncStatus: 'Sync Failed' as const,
                errorDetail: 'Simulated 503 Gateway Timeout from Enterprise Sync Endpoint — Tap Retry.',
              }
            : { ...item, syncStatus: 'Synced' as const }
        );
        return {
          syncingNow: false,
          simulateSyncFailureNext: false,
          syncQueue: failedQueue,
        };
      }

      // Reconcile temporary IDs (TMP-MOB-xxx -> ENT-MOB-xxx) while preserving QA approval status
      const reconciledAssets = s.assets.map((a) => {
        if (a.tempLocalId && a.id.startsWith('TMP-')) {
          const entId = `${a.assetType.slice(0, 3).toUpperCase()}-SEE-${Math.floor(210 + Math.random() * 90)}`;
          return { ...a, id: entId, verificationStatus: 'Pending QA' as const };
        }
        return a;
      });

      const workOrders = s.workOrders.map((wo) =>
        wo.syncStatus === 'Pending Sync'
          ? {
              ...wo,
              syncStatus: 'Synced' as const,
              businessStatus:
                wo.businessStatus === 'Submitted' ? ('Under QA Review' as const) : wo.businessStatus,
            }
          : wo
      );

      const evidences = s.evidences.map((e) => ({ ...e, syncStatus: 'Synced' as const }));
      const asBuilts = s.asBuilts.map((ab) => ({ ...ab, syncStatus: 'Synced' as const }));

      const next: FieldStoreState = {
        ...s,
        syncingNow: false,
        assets: reconciledAssets,
        workOrders,
        evidences,
        asBuilts,
        syncQueue: [],
        lastSuccessfulSync: nowStamp(),
        auditEvents: [
          {
            id: `AUD-${Date.now()}`,
            timestamp: nowStamp(),
            action: `Synchronized ${s.syncQueue.length} field record(s) to Enterprise QA queue`,
            actor: s.engineerName,
          },
          ...s.auditEvents,
        ],
      };
      persistSnapshot(next);
      return next;
    });
  },

  resolveConflict: (conflictId, choice) => {
    set((s) => {
      const conflicts = s.conflicts.map((c) => {
        if (c.id !== conflictId) return c;
        const resolution =
          choice === 'local'
            ? ('Local Draft Preserved' as const)
            : choice === 'server'
            ? ('Server Version Accepted' as const)
            : ('Escalated to Admin' as const);
        return { ...c, resolution };
      });
      const next = { ...s, conflicts };
      persistSnapshot(next);
      return next;
    });
  },

  resetAllDemoData: async () => {
    await idbClearAll();
    set({
      assets: SHARED_ASSETS,
      workOrders: INITIAL_WORK_ORDERS,
      surveys: INITIAL_SURVEYS,
      asBuilts: [],
      evidences: INITIAL_EVIDENCE,
      offlinePacks: INITIAL_OFFLINE_MAP_PACKS,
      syncQueue: [],
      conflicts: INITIAL_CONFLICTS,
      isOnline: true,
      gpsMode: 'device-or-sim',
      storageFullSim: false,
      simulateSyncFailureNext: false,
      lastSuccessfulSync: '2026-12-17 09:45',
    });
  },
}));
