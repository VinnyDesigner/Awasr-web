export type AssetCategory =
  | 'fiber_access'
  | 'physical_infra'
  | 'transport'
  | 'buildings'
  | 'administrative';

export type AssetType =
  | 'POP'
  | 'OLT'
  | 'FDH'
  | 'NAP'
  | 'Splitter'
  | 'Customer Service Area'
  | 'Duct Route'
  | 'Fiber Route'
  | 'Chamber'
  | 'Manhole'
  | 'Handhole'
  | 'Utility Corridor'
  | 'Backbone Route'
  | 'DWDM Route'
  | 'Aggregation Site'
  | 'Transit Node'
  | 'Data Center'
  | 'Technical Site'
  | 'Customer Building'
  | 'Coverage Area'
  | 'Coverage Gap';

export type GeometryType = 'Point' | 'LineString' | 'Polygon';

export type OperationalStatus =
  | 'Operational'
  | 'Planned'
  | 'Under Construction'
  | 'Maintenance'
  | 'Degraded';

export type LifecycleStatus =
  | 'In Service'
  | 'As-Built'
  | 'Designed'
  | 'Proposed'
  | 'Retired';

export type VerificationStatus =
  | 'Verified'
  | 'Unverified'
  | 'Pending QA'
  | 'Needs Correction';

export interface AssetDocument {
  id: string;
  title: string;
  type: 'PDF' | 'CAD' | 'CSV' | 'GeoJSON';
  size: string;
  uploadedAt: string;
  uploadedBy: string;
}

export interface AssetPhotograph {
  id: string;
  caption: string;
  capturedAt: string;
  capturedBy: string;
  gps: string;
  tag: 'Cabinet' | 'Chamber' | 'Splice' | 'Site' | 'Route';
  url?: string;
}

export interface AssetChangeEntry {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  field?: string;
  oldValue?: string;
  newValue?: string;
  version?: string;
}

export interface TelecomAsset {
  id: string;
  name: string;
  category: AssetCategory;
  assetType: AssetType;
  subtype: string;
  geometryType: GeometryType;
  point?: [number, number]; // [lat, lng]
  path?: [number, number][]; // [[lat, lng], ...]
  polygon?: [number, number][]; // [[lat, lng], ...]
  governorate: string;
  wilayat: string;
  operationalStatus: OperationalStatus;
  lifecycleStatus: LifecycleStatus;
  installationDate: string;
  lastInspectionDate: string;
  parentAssetId?: string;
  connectedAssetIds: string[];
  associatedProjectId: string;
  totalCapacity?: number;
  usedCapacity?: number;
  availableCapacity?: number;
  capacityUnit?: 'Ports' | 'Fibers' | 'Gbps' | 'Premises';
  lengthKm?: number;
  premisesPassed?: number;
  serviceablePremises?: number;
  connectedPremises?: number;
  dataSource: string;
  verificationStatus: VerificationStatus;
  lastModifiedDate: string;
  modifiedBy: string;
  documents: AssetDocument[];
  photographs: AssetPhotograph[];
  changeHistory: AssetChangeEntry[];
}

export interface GovernorateSummary {
  id: string;
  name: string;
  arabicName: string;
  capital: string;
  center: [number, number];
  zoom: number;
  wilayats: string[];
  boundsPolygon: [number, number][];
  backboneKm: number;
  accessFiberKm: number;
  totalFiberKm: number;
  pops: number;
  olts: number;
  fdhs: number;
  naps: number;
  premisesPassed: number;
  serviceablePremises: number;
  connectedPremises: number;
  activeProjects: number;
  openFieldAssignments: number;
  completedFieldAssignments: number;
  dataQualityScore: number;
}

export interface WilayatLocation {
  name: string;
  governorate: string;
  center: [number, number];
  populationEstimate: number;
  premisesEstimate: number;
}

export type RoleName =
  | 'GIS Administrator'
  | 'GIS Engineer'
  | 'Network Planner'
  | 'Operations Manager'
  | 'Field Engineer'
  | 'Executive User';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: RoleName;
  department: string;
  status: 'Active' | 'Inactive' | 'Locked';
  mfaEnabled: boolean;
  ssoProvider: 'AWASR Entra ID (Simulated)';
  lastLogin: string;
  governorateScope: string;
}

export interface GISLayerConfig {
  id: string;
  name: string;
  group: 'Fiber Access' | 'Physical Infrastructure' | 'Transport' | 'Buildings & Facilities' | 'Administrative' | 'Planning Overlays';
  assetTypes: AssetType[];
  geometryType: GeometryType;
  visible: boolean;
  opacity: number;
  minZoom: number;
  maxZoom: number;
  color: string;
  dashed?: boolean;
  recordCount: number;
  dataSource: string;
  crs: string;
  owner: string;
  lastUpdated: string;
  publicationStatus: 'Published' | 'Draft' | 'Staging';
  editableBy: RoleName[];
  fields: { name: string; type: string; nullable: boolean; domain?: string }[];
}

export interface ExpansionProject {
  id: string;
  name: string;
  governorate: string;
  wilayat: string;
  phase: 'Phase 1' | 'Phase 2' | 'Phase 3';
  status: 'Planning' | 'Feasibility' | 'Engineering Review' | 'Approved' | 'In Construction' | 'Completed';
  progressPct: number;
  proposedFiberKm: number;
  infrastructureReusePct: number;
  estimatedPremises: number;
  indicativeCostOMR: number;
  leadEngineer: string;
  targetDate: string;
  center: [number, number];
  polygon: [number, number][];
}

export type WorkflowCategory =
  | 'New Network Rollout'
  | 'Expansion Project'
  | 'Site Selection'
  | 'Design Approval'
  | 'Route Approval'
  | 'Change Management'
  | 'Site Inspection'
  | 'Infrastructure Verification'
  | 'Survey Management';

export type WorkflowGroup = 'Planning' | 'Engineering' | 'Operations';

export interface WorkflowItem {
  id: string;
  title: string;
  group: WorkflowGroup;
  category: WorkflowCategory;
  status: 'Draft' | 'Pending Review' | 'In Progress' | 'Returned' | 'Approved' | 'Completed';
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  department: string;
  assignee: string;
  requester: string;
  dueDate: string;
  createdAt: string;
  projectId: string;
  assetId?: string;
  governorate: string;
  wilayat: string;
  location: [number, number];
  stageIndex: number;
  stages: string[];
  description: string;
  comments: { id: string; author: string; role: string; text: string; timestamp: string }[];
  documents: string[];
  history: { timestamp: string; actor: string; action: string }[];
}

export interface FieldAssignment {
  id: string; // e.g., WO-2026-0148, SRV-2026-0068
  title: string;
  type: 'Site Inspection' | 'Infrastructure Verification' | 'Field Survey' | 'As-Built Capture';
  status: 'Assigned' | 'In Field' | 'Submitted for QA' | 'Returned' | 'Verified & Approved';
  mobileSyncStatus: 'Synced' | 'Offline Queued' | 'Pending Upload';
  assignee: string;
  team: string;
  assetId: string;
  governorate: string;
  wilayat: string;
  coordinates: [number, number];
  dueDate: string;
  submittedAt?: string;
  gpsAccuracyMeters?: number;
  observations: string;
  checklist: { label: string; checked: boolean }[];
  photos: AssetPhotograph[];
}

export interface PlanningScenario {
  id: string;
  module: 'new-area' | 'routes' | 'coverage' | 'demand' | 'capacity' | 'expansion' | 'prioritization' | 'feasibility';
  name: string;
  governorate: string;
  wilayat: string;
  createdAt: string;
  createdBy: string;
  status: 'Draft' | 'Saved' | 'Submitted';
  summaryMetric: string;
  notes: string;
  parameters: Record<string, string | number | boolean>;
}

export interface EditVersion {
  id: string;
  name: string;
  owner: string;
  createdAt: string;
  status: 'Draft' | 'Pending Review' | 'Approved' | 'Published' | 'Conflict';
  targetAssetId: string;
  summary: string;
  changes: { field: string; before: string; after: string }[];
  hasConflict?: boolean;
}

export interface IntegrationSystem {
  id: string;
  name: string;
  group: 'OSS' | 'BSS' | 'Enterprise' | 'External';
  category: string;
  protocol: 'REST API' | 'SOAP / Web Service' | 'OGC WFS/WMS' | 'GeoJSON / Webhook';
  mode: 'Real-Time' | 'Batch (Hourly)' | 'Batch (Daily)';
  endpoint: string;
  status: 'Connected' | 'Degraded' | 'Error' | 'Standby';
  lastSync: string;
  recordsSynced: number;
  errorCount: number;
  lastError?: string;
  mappings: { sourceField: string; targetField: string; transform: string }[];
}

export interface MigrationDataset {
  id: string;
  name: string;
  sourceFormat: 'CAD (.dwg)' | 'Shapefile (.shp)' | 'Excel / CSV' | 'Legacy Oracle Spatial' | 'KML / KMZ';
  targetFeatureClass: string;
  status: 'Assessed' | 'Cleansing' | 'Migrating' | 'Reconciled' | 'Exception Review';
  sourceRecords: number;
  migratedRecords: number;
  reconciledRecords: number;
  failedRecords: number;
  accuracyPct: number;
  rulesApplied: string[];
  exceptions: { id: string; recordRef: string; issue: string; severity: 'High' | 'Medium'; resolved: boolean }[];
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  severity: 'INFO' | 'WARNING' | 'ERROR' | 'SECURITY';
  category: 'System' | 'Security' | 'GIS Edit' | 'Workflow' | 'Integration' | 'API';
  actor: string;
  message: string;
  target?: string;
  latencyMs?: number;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: string;
  read: boolean;
  linkTo?: string;
}
