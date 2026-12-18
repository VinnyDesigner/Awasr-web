// Shared Data Contract between AWASR Enterprise GIS (Web) and AWASR Field GIS (Mobile)
// Synchronization Status is kept strictly separate from Business Approval Status (Section 19).

export type SyncStatus =
  | 'Synced'
  | 'Pending Sync'
  | 'Syncing'
  | 'Sync Failed';

export type BusinessWorkflowStatus =
  | 'Assigned'
  | 'In Progress'
  | 'Draft'
  | 'Submitted'
  | 'Under QA Review'
  | 'Returned for Correction'
  | 'Approved'
  | 'Completed';

export type AssetCategoryType =
  | 'POP'
  | 'OLT'
  | 'FDH'
  | 'NAP'
  | 'Splitter'
  | 'Fiber Route'
  | 'Duct Route'
  | 'Chamber'
  | 'Manhole'
  | 'Handhole'
  | 'Backbone Route'
  | 'DWDM Route'
  | 'Aggregation Site'
  | 'Transit Node'
  | 'Technical Site'
  | 'Customer Building'
  | 'Customer Service Area'
  | 'Coverage Area'
  | 'Utility Corridor';

export type GeometryKind = 'Point' | 'LineString' | 'Polygon';

export interface FieldAssetRecord {
  id: string;
  tempLocalId?: string;
  name: string;
  assetType: AssetCategoryType;
  subtype: string;
  geometryType: GeometryKind;
  point?: [number, number]; // [lat, lng]
  path?: [number, number][];
  polygon?: [number, number][];
  governorate: string;
  wilayat: string;
  operationalStatus: 'Operational' | 'Planned' | 'Under Construction' | 'Maintenance';
  verificationStatus: 'Verified' | 'Unverified' | 'Pending QA' | 'Needs Correction';
  condition: 'Good' | 'Fair' | 'Damaged' | 'Needs Repair';
  parentAssetId?: string;
  associatedProjectId: string;
  capacitySummary?: string;
  lastVerifiedDate: string;
  documents: { id: string; title: string; type: string }[];
  notes?: string;
}

export type TaskType =
  | 'Infrastructure Verification'
  | 'Site Inspection'
  | 'Field Survey'
  | 'As-Built Collection';

export interface FieldWorkOrder {
  id: string; // e.g. WO-2026-0148
  workflowId: string; // e.g. WF-2026-0148
  projectId: string; // e.g. PRJ-2026-024
  title: string;
  taskType: TaskType;
  assetId: string;
  surveyId?: string;
  governorate: string;
  wilayat: string;
  coordinates: [number, number];
  assignedTo: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  dueDate: string;
  businessStatus: BusinessWorkflowStatus;
  syncStatus: SyncStatus;
  offlineAvailable: boolean;
  description: string;
  requiredActivities: string[];
  requiredEvidence: string[];
  supervisorComments?: string;
  supportingDocs: string[];
  history: { timestamp: string; actor: string; action: string }[];
}

export type PhotoCategory =
  | 'Asset overview'
  | 'Asset identification'
  | 'Infrastructure condition'
  | 'Route observation'
  | 'Site inspection'
  | 'As-built evidence';

export type GpsSourceKind = 'Device GPS' | 'Simulated Oman GPS' | 'Manual Pin' | 'Unavailable';

export interface GeotaggedEvidence {
  id: string;
  assetId?: string;
  workOrderId?: string;
  surveyId?: string;
  category: PhotoCategory;
  description: string;
  imageDataUrl: string;
  capturedAt: string;
  latitude: number | null;
  longitude: number | null;
  accuracyMeters: number | null;
  gpsSource: GpsSourceKind;
  syncStatus: SyncStatus;
}

export interface SyncQueueItem {
  id: string;
  kind:
    | 'Asset Verification'
    | 'New Asset Capture'
    | 'Field Survey'
    | 'As-Built Collection'
    | 'Evidence Photo'
    | 'Task Status Update';
  recordId: string;
  tempLocalId?: string;
  title: string;
  createdAt: string;
  syncStatus: SyncStatus;
  approvalStatus: BusinessWorkflowStatus;
  errorDetail?: string;
  payloadSummary: string;
}

export interface SyncConflictRecord {
  id: string;
  assetId: string;
  assetName: string;
  localVersion: string;
  serverVersion: string;
  changedFields: { field: string; localValue: string; serverValue: string }[];
  explanation: string;
  resolution: 'Unresolved' | 'Local Draft Preserved' | 'Server Version Accepted' | 'Escalated to Admin';
}

export interface OfflineMapPack {
  id: string;
  name: string;
  governorate: string;
  wilayat: string;
  center: [number, number];
  zoom: number;
  extentLabel: string;
  includedLayers: string[];
  sizeMb: number;
  downloaded: boolean;
  lastUpdated: string;
  assetCount: number;
}

export interface SurveyQuestion {
  id: string;
  label: string;
  type: 'radio' | 'dropdown' | 'text' | 'numeric' | 'checkbox' | 'date';
  required: boolean;
  options?: string[];
  conditionalOn?: { questionId: string; value: string };
}

export interface FieldSurveyRecord {
  id: string; // e.g., SRV-2026-0068
  workOrderId: string;
  surveyType:
    | 'Site inspection'
    | 'Infrastructure verification'
    | 'Route survey'
    | 'New area survey'
    | 'Survey management';
  locationLabel: string;
  coordinates: [number, number];
  assignedEngineer: string;
  businessStatus: BusinessWorkflowStatus;
  syncStatus: SyncStatus;
  supervisorNote?: string;
  lastAutoSaved?: string;
  answers: Record<string, string | number | boolean>;
  evidenceIds: string[];
}

export interface AsBuiltCollectionRecord {
  id: string;
  geometryType: GeometryKind;
  assetOrRouteType: string;
  projectId: string;
  plannedRouteRef?: string;
  installedLengthMeters: number;
  installationStatus: 'Installed' | 'Partially Installed' | 'Tested & Ready';
  startAssetId: string;
  endAssetId: string;
  coordinates: [number, number][];
  deviations: string;
  notes: string;
  gpsSource: GpsSourceKind;
  accuracyMeters: number | null;
  syncStatus: SyncStatus;
  approvalStatus: BusinessWorkflowStatus;
  createdAt: string;
}
