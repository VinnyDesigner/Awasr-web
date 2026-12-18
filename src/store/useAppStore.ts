import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  TelecomAsset,
  GISLayerConfig,
  ExpansionProject,
  WorkflowItem,
  FieldAssignment,
  UserAccount,
  IntegrationSystem,
  MigrationDataset,
  AuditLogEntry,
  EditVersion,
  PlanningScenario,
  AppNotification,
  RoleName,
} from '../types/gis';
import { TELECOM_ASSETS, INITIAL_GIS_LAYERS, EXPANSION_PROJECTS } from '../data/telecomDataset';
import {
  INITIAL_WORKFLOWS,
  INITIAL_FIELD_ASSIGNMENTS,
  INITIAL_USERS,
  INITIAL_INTEGRATIONS,
  INITIAL_MIGRATION_DATASETS,
  INITIAL_AUDIT_LOGS,
  INITIAL_EDIT_VERSIONS,
  INITIAL_PLANNING_SCENARIOS,
  INITIAL_NOTIFICATIONS,
} from '../data/enterpriseOpsDataset';

export interface ToastNotice {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  title: string;
  message?: string;
}

interface AppState {
  // Auth & Role Simulation
  isAuthenticated: boolean;
  sessionExpired: boolean;
  currentUser: UserAccount;
  loginAsRole: (role: RoleName) => void;
  logout: (expired?: boolean) => void;

  // Global Shell UI
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  selectedGovernorate: string; // 'All' or governorate name
  setSelectedGovernorate: (gov: string) => void;
  lastWorkspace: { title: string; route: string; timestamp: string };
  setLastWorkspace: (title: string, route: string) => void;
  notifications: AppNotification[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  toasts: ToastNotice[];
  pushToast: (toast: Omit<ToastNotice, 'id'>) => void;
  dismissToast: (id: string) => void;

  // GIS & Network Data
  assets: TelecomAsset[];
  selectedAssetId: string | null;
  setSelectedAssetId: (id: string | null) => void;
  updateAsset: (id: string, patch: Partial<TelecomAsset>, actor?: string) => void;
  addAsset: (asset: TelecomAsset) => void;

  layers: GISLayerConfig[];
  toggleLayerVisibility: (layerId: string) => void;
  setLayerOpacity: (layerId: string, opacity: number) => void;
  updateLayer: (layerId: string, patch: Partial<GISLayerConfig>) => void;
  addLayer: (layer: GISLayerConfig) => void;

  // Spatial Editing & Versions
  editVersions: EditVersion[];
  addEditVersion: (version: EditVersion) => void;
  updateEditVersionStatus: (id: string, status: EditVersion['status']) => void;

  // Planning & Projects
  projects: ExpansionProject[];
  scenarios: PlanningScenario[];
  addScenario: (scenario: PlanningScenario) => void;

  // Workflows & Field Operations
  workflows: WorkflowItem[];
  addWorkflow: (wf: WorkflowItem) => void;
  updateWorkflow: (id: string, patch: Partial<WorkflowItem>) => void;
  fieldAssignments: FieldAssignment[];
  addFieldAssignment: (fa: FieldAssignment) => void;
  updateFieldAssignment: (id: string, patch: Partial<FieldAssignment>) => void;

  // Administration
  users: UserAccount[];
  addUser: (user: UserAccount) => void;
  updateUser: (id: string, patch: Partial<UserAccount>) => void;
  integrations: IntegrationSystem[];
  updateIntegration: (id: string, patch: Partial<IntegrationSystem>) => void;
  migrationDatasets: MigrationDataset[];
  updateMigrationDataset: (id: string, patch: Partial<MigrationDataset>) => void;
  auditLogs: AuditLogEntry[];
  addAuditLog: (entry: Omit<AuditLogEntry, 'id' | 'timestamp'>) => void;

  // Reset
  resetDemoData: () => void;
}

const nowStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      isAuthenticated: true,
      sessionExpired: false,
      currentUser: INITIAL_USERS[0],

      loginAsRole: (role) => {
        const matched = get().users.find((u) => u.role === role) || INITIAL_USERS[0];
        set((state) => ({
          isAuthenticated: true,
          sessionExpired: false,
          currentUser: matched,
          auditLogs: [
            {
              id: `AUD-${Date.now()}`,
              timestamp: nowStr(),
              severity: 'SECURITY',
              category: 'Security',
              actor: matched.name,
              message: `Signed in via Simulated Enterprise SSO + MFA as ${matched.role}`,
              target: 'Auth Gateway',
              latencyMs: 280,
            },
            ...state.auditLogs,
          ],
        }));
      },

      logout: (expired = false) =>
        set({
          isAuthenticated: false,
          sessionExpired: expired,
        }),

      sidebarCollapsed: false,
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      selectedGovernorate: 'All',
      setSelectedGovernorate: (gov) => set({ selectedGovernorate: gov }),
      lastWorkspace: {
        title: 'Unified GIS Map Viewer',
        route: '/gis/map',
        timestamp: '10 mins ago',
      },
      setLastWorkspace: (title, route) =>
        set({ lastWorkspace: { title, route, timestamp: 'Just now' } }),

      notifications: INITIAL_NOTIFICATIONS,
      markNotificationRead: (id) =>
        set((s) => ({
          notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        })),
      markAllNotificationsRead: () =>
        set((s) => ({
          notifications: s.notifications.map((n) => ({ ...n, read: true })),
        })),

      toasts: [],
      pushToast: (toast) => {
        const id = `TST-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        set((s) => ({ toasts: [...s.toasts, { ...toast, id }] }));
        setTimeout(() => {
          set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
        }, 4200);
      },
      dismissToast: (id) =>
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      assets: TELECOM_ASSETS,
      selectedAssetId: 'FDH-SEE-024',
      setSelectedAssetId: (id) => set({ selectedAssetId: id }),

      updateAsset: (id, patch, actor) =>
        set((s) => {
          const who = actor || s.currentUser.name;
          return {
            assets: s.assets.map((a) =>
              a.id === id
                ? {
                    ...a,
                    ...patch,
                    lastModifiedDate: nowStr().slice(0, 10),
                    modifiedBy: who,
                    changeHistory: [
                      {
                        id: `CHG-${Date.now()}`,
                        timestamp: nowStr(),
                        user: who,
                        action: 'Updated asset record',
                        field: Object.keys(patch).join(', '),
                        newValue: JSON.stringify(patch).slice(0, 80),
                      },
                      ...a.changeHistory,
                    ],
                  }
                : a
            ),
            auditLogs: [
              {
                id: `AUD-${Date.now()}`,
                timestamp: nowStr(),
                severity: 'INFO',
                category: 'GIS Edit',
                actor: who,
                message: `Updated attributes/geometry for ${id}`,
                target: id,
                latencyMs: 310,
              },
              ...s.auditLogs,
            ],
          };
        }),

      addAsset: (asset) =>
        set((s) => ({
          assets: [asset, ...s.assets],
          auditLogs: [
            {
              id: `AUD-${Date.now()}`,
              timestamp: nowStr(),
              severity: 'INFO',
              category: 'GIS Edit',
              actor: s.currentUser.name,
              message: `Created new ${asset.assetType} feature ${asset.id}`,
              target: asset.id,
              latencyMs: 420,
            },
            ...s.auditLogs,
          ],
        })),

      layers: INITIAL_GIS_LAYERS,
      toggleLayerVisibility: (layerId) =>
        set((s) => ({
          layers: s.layers.map((l) => (l.id === layerId ? { ...l, visible: !l.visible } : l)),
        })),
      setLayerOpacity: (layerId, opacity) =>
        set((s) => ({
          layers: s.layers.map((l) => (l.id === layerId ? { ...l, opacity } : l)),
        })),
      updateLayer: (layerId, patch) =>
        set((s) => ({
          layers: s.layers.map((l) =>
            l.id === layerId ? { ...l, ...patch, lastUpdated: nowStr().slice(0, 10) } : l
          ),
        })),
      addLayer: (layer) =>
        set((s) => ({
          layers: [...s.layers, layer],
          auditLogs: [
            {
              id: `AUD-${Date.now()}`,
              timestamp: nowStr(),
              severity: 'INFO',
              category: 'GIS Edit',
              actor: s.currentUser.name,
              message: `Published new GIS layer ${layer.name} (${layer.id})`,
              target: layer.id,
              latencyMs: 540,
            },
            ...s.auditLogs,
          ],
        })),

      editVersions: INITIAL_EDIT_VERSIONS,
      addEditVersion: (version) =>
        set((s) => ({
          editVersions: [version, ...s.editVersions],
        })),
      updateEditVersionStatus: (id, status) =>
        set((s) => ({
          editVersions: s.editVersions.map((v) =>
            v.id === id ? { ...v, status, hasConflict: status === 'Conflict' } : v
          ),
          auditLogs: [
            {
              id: `AUD-${Date.now()}`,
              timestamp: nowStr(),
              severity: 'INFO',
              category: 'GIS Edit',
              actor: s.currentUser.name,
              message: `Version ${id} transitioned to ${status}`,
              target: id,
              latencyMs: 390,
            },
            ...s.auditLogs,
          ],
        })),

      projects: EXPANSION_PROJECTS,
      scenarios: INITIAL_PLANNING_SCENARIOS,
      addScenario: (scenario) =>
        set((s) => ({
          scenarios: [scenario, ...s.scenarios],
          auditLogs: [
            {
              id: `AUD-${Date.now()}`,
              timestamp: nowStr(),
              severity: 'INFO',
              category: 'Workflow',
              actor: s.currentUser.name,
              message: `Saved planning scenario "${scenario.name}" (${scenario.module})`,
              target: scenario.id,
              latencyMs: 260,
            },
            ...s.auditLogs,
          ],
        })),

      workflows: INITIAL_WORKFLOWS,
      addWorkflow: (wf) =>
        set((s) => ({
          workflows: [wf, ...s.workflows],
          auditLogs: [
            {
              id: `AUD-${Date.now()}`,
              timestamp: nowStr(),
              severity: 'INFO',
              category: 'Workflow',
              actor: s.currentUser.name,
              message: `Created workflow ${wf.id}: ${wf.title}`,
              target: wf.id,
              latencyMs: 290,
            },
            ...s.auditLogs,
          ],
        })),
      updateWorkflow: (id, patch) =>
        set((s) => ({
          workflows: s.workflows.map((w) => (w.id === id ? { ...w, ...patch } : w)),
          auditLogs: [
            {
              id: `AUD-${Date.now()}`,
              timestamp: nowStr(),
              severity: 'INFO',
              category: 'Workflow',
              actor: s.currentUser.name,
              message: `Updated workflow ${id}${patch.status ? ` -> ${patch.status}` : ''}`,
              target: id,
              latencyMs: 230,
            },
            ...s.auditLogs,
          ],
        })),

      fieldAssignments: INITIAL_FIELD_ASSIGNMENTS,
      addFieldAssignment: (fa) =>
        set((s) => ({
          fieldAssignments: [fa, ...s.fieldAssignments],
        })),
      updateFieldAssignment: (id, patch) =>
        set((s) => ({
          fieldAssignments: s.fieldAssignments.map((f) => (f.id === id ? { ...f, ...patch } : f)),
        })),

      users: INITIAL_USERS,
      addUser: (user) =>
        set((s) => ({
          users: [user, ...s.users],
          auditLogs: [
            {
              id: `AUD-${Date.now()}`,
              timestamp: nowStr(),
              severity: 'SECURITY',
              category: 'Security',
              actor: s.currentUser.name,
              message: `Provisioned user ${user.name} (${user.role})`,
              target: user.id,
              latencyMs: 210,
            },
            ...s.auditLogs,
          ],
        })),
      updateUser: (id, patch) =>
        set((s) => ({
          users: s.users.map((u) => (u.id === id ? { ...u, ...patch } : u)),
        })),

      integrations: INITIAL_INTEGRATIONS,
      updateIntegration: (id, patch) =>
        set((s) => ({
          integrations: s.integrations.map((i) => (i.id === id ? { ...i, ...patch } : i)),
        })),

      migrationDatasets: INITIAL_MIGRATION_DATASETS,
      updateMigrationDataset: (id, patch) =>
        set((s) => ({
          migrationDatasets: s.migrationDatasets.map((m) => (m.id === id ? { ...m, ...patch } : m)),
        })),

      auditLogs: INITIAL_AUDIT_LOGS,
      addAuditLog: (entry) =>
        set((s) => ({
          auditLogs: [
            { ...entry, id: `AUD-${Date.now()}`, timestamp: nowStr() },
            ...s.auditLogs,
          ],
        })),

      resetDemoData: () =>
        set({
          assets: TELECOM_ASSETS,
          layers: INITIAL_GIS_LAYERS,
          projects: EXPANSION_PROJECTS,
          scenarios: INITIAL_PLANNING_SCENARIOS,
          workflows: INITIAL_WORKFLOWS,
          fieldAssignments: INITIAL_FIELD_ASSIGNMENTS,
          users: INITIAL_USERS,
          integrations: INITIAL_INTEGRATIONS,
          migrationDatasets: INITIAL_MIGRATION_DATASETS,
          auditLogs: INITIAL_AUDIT_LOGS,
          editVersions: INITIAL_EDIT_VERSIONS,
          notifications: INITIAL_NOTIFICATIONS,
          selectedGovernorate: 'All',
          selectedAssetId: 'FDH-SEE-024',
        }),
    }),
    {
      name: 'awasr-enterprise-gis-state-v1',
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        currentUser: state.currentUser,
        selectedGovernorate: state.selectedGovernorate,
        sidebarCollapsed: state.sidebarCollapsed,
        lastWorkspace: state.lastWorkspace,
        assets: state.assets,
        layers: state.layers,
        editVersions: state.editVersions,
        scenarios: state.scenarios,
        workflows: state.workflows,
        fieldAssignments: state.fieldAssignments,
        users: state.users,
        integrations: state.integrations,
        migrationDatasets: state.migrationDatasets,
      }),
    }
  )
);
