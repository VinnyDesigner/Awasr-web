export interface ScreenInventoryItem {
  code: string;
  name: string;
  route: string;
  module: string;
  rfpRef: string;
  summary: string;
  journeyTags: string[];
}

export const SCREEN_INVENTORY: ScreenInventoryItem[] = [
  { code: 'SSO', name: 'Enterprise SSO Login', route: '/login', module: 'Authentication & Home', rfpRef: 'Security (SSO & MFA)', summary: 'Split-screen Oman fiber login with simulated SSO, MFA challenge, error & session-expired states.', journeyTags: ['Flow A'] },
  { code: 'HOME', name: 'Application Home', route: '/home', module: 'Authentication & Home', rfpRef: 'Operations Launchpad', summary: 'Executive operational launchpad with nationwide KPI ribbon, Oman map, governorate coverage & tasks.', journeyTags: ['Flow A'] },
  { code: 'MAP', name: 'Unified GIS Map Viewer', route: '/gis/map', module: 'Enterprise Web GIS', rfpRef: 'Geospatial Visualization', summary: 'Flagship interactive GIS workspace with layer tree, measure/draw tools, basemaps, 2D/3D, and attribute table.', journeyTags: ['Flow A'] },
  { code: 'LYR', name: 'Layer & Geodatabase Management', route: '/gis/layers', module: 'Enterprise Web GIS', rfpRef: 'Layers & Geodatabases', summary: 'Three-panel geodatabase catalogue with attribute schema, domains, symbology, scale rules & live preview.', journeyTags: ['Flow B'] },
  { code: 'QRY', name: 'Advanced Search & Spatial Query', route: '/gis/query', module: 'Enterprise Web GIS', rfpRef: 'Search & Spatial Query', summary: 'Visual AND/OR attribute builder + spatial buffer/boundary queries (e.g. unverified NAPs within 250m in Seeb).', journeyTags: ['Flow A'] },
  { code: 'EDT', name: 'Spatial Editing & Version Management', route: '/gis/editing', module: 'Enterprise Web GIS', rfpRef: 'Version Control & Audit', summary: 'Create/modify geometry, snapping, validation, version diff, conflict reconcile & controlled GIS publish.', journeyTags: ['Flow B'] },
  { code: 'NET', name: 'Telecommunications Network Viewer', route: '/network/viewer', module: 'Network Management', rfpRef: 'Network Operations Map', summary: 'Connectivity-focused FTTH & transport map with capacity/verification overlays and path highlighting.', journeyTags: ['Flow A'] },
  { code: 'INV', name: 'Network Asset Inventory', route: '/network/assets', module: 'Network Management', rfpRef: 'Telecom Asset Register', summary: 'Synchronized map + searchable/sortable inventory across all telecom asset categories with CSV export.', journeyTags: ['Flow A'] },
  { code: 'TRC', name: 'Network Connectivity & Tracing', route: '/network/tracing', module: 'Network Management', rfpRef: 'ArcGIS Utility Network', summary: 'Simulated Utility Network upstream/downstream/connected/path trace with barriers and animated path.', journeyTags: ['Flow A'] },
  { code: 'TOP', name: 'Network Topology & Asset Details', route: '/network/topology', module: 'Network Management', rfpRef: 'Utility Network Hierarchy', summary: 'Split geographic map + interactive schematic diagram (POP -> OLT -> Feeder -> FDH -> Splitter -> NAP).', journeyTags: ['Flow A'] },
  { code: 'ARE', name: 'New Area Planning', route: '/planning/new-area', module: 'Planning & Analytics', rfpRef: 'New Area Rollout', summary: 'Define new FTTH rollout project, AOI bounds, nearby POP/OLT analysis, and planning scenario submission.', journeyTags: ['Flow C'] },
  { code: 'RTE', name: 'Route Selection Analysis', route: '/planning/routes', module: 'Planning & Analytics', rfpRef: 'Corridor Optimization', summary: 'Compare multiple road/utility corridor route alternatives by length, duct reuse %, and illustrative cost.', journeyTags: ['Flow C'] },
  { code: 'COV', name: 'Coverage Planning', route: '/planning/coverage', module: 'Planning & Analytics', rfpRef: 'Coverage & Gap Analysis', summary: 'Existing vs proposed coverage polygons, gap analysis, premises passed/serviceable/connected metrics.', journeyTags: ['Flow C'] },
  { code: 'DMD', name: 'Demand Forecasting', route: '/planning/demand', module: 'Planning & Analytics', rfpRef: 'Spatial Demand Modeling', summary: '12/24/36-month Low/Base/High illustrative demand projections, hotspots, and regional charts.', journeyTags: ['Flow C'] },
  { code: 'CAP', name: 'Capacity Forecasting', route: '/planning/capacity', module: 'Planning & Analytics', rfpRef: 'Port & Chassis Capacity', summary: 'Mathematically consistent OLT/FDH/NAP port utilization, thresholds, and upgrade projections.', journeyTags: ['Flow C'] },
  { code: 'EXP', name: 'Network Expansion Planning', route: '/planning/expansion', module: 'Planning & Analytics', rfpRef: 'Expansion Portfolio', summary: 'Multi-phase expansion portfolio, proposed routes/assets, milestones, and workflow submission.', journeyTags: ['Flow C'] },
  { code: 'PRI', name: 'Build-out Prioritization', route: '/planning/prioritization', module: 'Planning & Analytics', rfpRef: 'Spatial Decision Support', summary: 'Configurable weighted multi-criteria spatial scoring & live candidate area ranking.', journeyTags: ['Flow C'] },
  { code: 'FEA', name: 'Feasibility Assessment', route: '/planning/feasibility', module: 'Planning & Analytics', rfpRef: 'Engineering Feasibility', summary: 'Structured engineering & terrain feasibility checklist, survey needs, and report generation.', journeyTags: ['Flow C'] },
  { code: 'WFC', name: 'Workflow Management Centre', route: '/workflows', module: 'Workflow Management', rfpRef: 'Workflow Automation', summary: 'Unified List & Kanban workflow hub across all Planning, Engineering, and Operations workflow types.', journeyTags: ['Flow B', 'Flow C', 'Flow D'] },
  { code: 'WFP', name: 'Planning Workflows', route: '/workflows/planning', module: 'Workflow Management', rfpRef: 'Planning Lifecycle', summary: 'Rollout, expansion, and site selection lifecycle from Draft through Feasibility and Approval.', journeyTags: ['Flow C'] },
  { code: 'WFE', name: 'Engineering Workflows', route: '/workflows/engineering', module: 'Workflow Management', rfpRef: 'Design & Route Approvals', summary: 'Design, route, and change management approvals with existing vs proposed comparison and validation.', journeyTags: ['Flow B', 'Flow C'] },
  { code: 'WFO', name: 'Operations Workflows', route: '/workflows/operations', module: 'Workflow Management', rfpRef: 'Mobile GIS & Field QA', summary: 'Field inspections, infrastructure verification, mobile GPS/photo sync, and QA approval.', journeyTags: ['Flow D'] },
  { code: 'EXE', name: 'Executive Dashboard', route: '/dashboards/executive', module: 'Dashboards & Reports', rfpRef: 'Executive Intelligence', summary: 'Boardroom-quality nationwide FTTH coverage, governorate comparison, and expansion progress.', journeyTags: ['Flow E'] },
  { code: 'ENG', name: 'Engineering Dashboard', route: '/dashboards/engineering', module: 'Dashboards & Reports', rfpRef: 'Engineering Analytics', summary: 'Existing vs planned fiber, coverage gaps, capacity constraints, and design approval throughput.', journeyTags: ['Flow E'] },
  { code: 'OPS', name: 'Operations Dashboard', route: '/dashboards/operations', module: 'Dashboards & Reports', rfpRef: 'Operations Monitoring', summary: 'Field assignments, survey completion, QA backlog, team workload, and GIS data quality.', journeyTags: ['Flow D'] },
  { code: 'RPT', name: 'Reports & GIS Data Quality', route: '/reports', module: 'Dashboards & Reports', rfpRef: 'Reporting & Data Quality', summary: '8 report templates with live map/table preview, CSV/print PDF export, and validation issue drilldown.', journeyTags: ['Flow E'] },
  { code: 'SEC', name: 'Users, Roles & Security', route: '/admin/security', module: 'Administration', rfpRef: 'Security & RBAC', summary: 'User directory, 6-role RBAC permission matrix, live role simulation, SSO/MFA & encryption status.', journeyTags: ['Flow H'] },
  { code: 'INT', name: 'Enterprise Integration Centre', route: '/admin/integrations', module: 'Administration', rfpRef: 'Open APIs & Integrations', summary: 'OSS, BSS, Enterprise & External adapters with mock endpoint config, field mapping, test & retry.', journeyTags: ['Flow F'] },
  { code: 'MIG', name: 'Data Migration & Reconciliation', route: '/admin/migration', module: 'Administration', rfpRef: 'Data Migration (99.5%)', summary: 'Source dataset assessment, cleansing, mapping, batch reconciliation & exception resolution.', journeyTags: ['Flow G'] },
  { code: 'MON', name: 'System Monitoring & Audit Logs', route: '/admin/monitoring', module: 'Administration', rfpRef: 'Performance & Audit', summary: 'Service health, <3s/<2s/<5s performance indicators, searchable audit logs & data reset.', journeyTags: ['Flow B', 'Flow F', 'Flow H'] },
];

export const END_TO_END_JOURNEYS = [
  { id: 'A', title: 'GIS Asset Discovery', steps: ['Login', 'Home', 'GIS Map', 'Spatial Search', 'Topology', 'Network Trace'], startRoute: '/gis/map?asset=FDH-SEE-024' },
  { id: 'B', title: 'GIS Data Maintenance', steps: ['Layer Management', 'Spatial Editing', 'Engineering Review', 'Audit Log'], startRoute: '/gis/layers' },
  { id: 'C', title: 'Network Rollout Planning', steps: ['New Area', 'Coverage', 'Demand', 'Capacity', 'Routes', 'Expansion', 'Priority', 'Feasibility', 'Workflow'], startRoute: '/planning/new-area' },
  { id: 'D', title: 'Field Operations & QA', steps: ['Ops Workflow', 'Mobile Capture', 'QA Review', 'Ops Dashboard'], startRoute: '/workflows/operations' },
  { id: 'E', title: 'Enterprise Reporting', steps: ['Executive Dashboard', 'Engineering Dashboard', 'Reports & Export'], startRoute: '/dashboards/executive' },
  { id: 'F', title: 'Enterprise Integration', steps: ['Integration Centre', 'Field Mapping', 'Test & Retry Sync', 'Audit Log'], startRoute: '/admin/integrations' },
  { id: 'G', title: 'Data Migration', steps: ['Source Assessment', 'Mapping', 'Reconciliation', 'Exception Review'], startRoute: '/admin/migration' },
  { id: 'H', title: 'User Administration', steps: ['Users & Roles', 'RBAC Matrix', 'Role Switch', 'Audit Logs'], startRoute: '/admin/security' },
];
