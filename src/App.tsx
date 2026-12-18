import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AppShell } from './components/layout/AppShell';
import { useAppStore } from './store/useAppStore';

// Module 1: Auth & Home
import { LoginPage } from './pages/LoginPage';
import { HomePage } from './pages/HomePage';

// Module 2: Enterprise Web GIS
import { UnifiedMapPage } from './pages/gis/UnifiedMapPage';
import { LayerManagementPage } from './pages/gis/LayerManagementPage';
import { AdvancedSearchPage } from './pages/gis/AdvancedSearchPage';
import { SpatialEditingPage } from './pages/gis/SpatialEditingPage';

// Module 3: Telecommunications Network Management
import { NetworkViewerPage } from './pages/network/NetworkViewerPage';
import { AssetInventoryPage } from './pages/network/AssetInventoryPage';
import { NetworkTracingPage } from './pages/network/NetworkTracingPage';
import { NetworkTopologyPage } from './pages/network/NetworkTopologyPage';

// Module 4: Network Planning & Analytics
import { NewAreaPlanningPage } from './pages/planning/NewAreaPlanningPage';
import { RouteSelectionPage } from './pages/planning/RouteSelectionPage';
import { CoveragePlanningPage } from './pages/planning/CoveragePlanningPage';
import { DemandForecastingPage } from './pages/planning/DemandForecastingPage';
import { CapacityForecastingPage } from './pages/planning/CapacityForecastingPage';
import { ExpansionPlanningPage } from './pages/planning/ExpansionPlanningPage';
import { BuildoutPrioritizationPage } from './pages/planning/BuildoutPrioritizationPage';
import { FeasibilityAssessmentPage } from './pages/planning/FeasibilityAssessmentPage';

// Module 5: Workflow Management
import { WorkflowCentrePage } from './pages/workflows/WorkflowCentrePage';
import { PlanningWorkflowsPage } from './pages/workflows/PlanningWorkflowsPage';
import { EngineeringWorkflowsPage } from './pages/workflows/EngineeringWorkflowsPage';
import { OperationsWorkflowsPage } from './pages/workflows/OperationsWorkflowsPage';

// Module 6: Dashboards & Reports
import { ExecutiveDashboardPage } from './pages/dashboards/ExecutiveDashboardPage';
import { EngineeringDashboardPage } from './pages/dashboards/EngineeringDashboardPage';
import { OperationsDashboardPage } from './pages/dashboards/OperationsDashboardPage';
import { ReportsPage } from './pages/dashboards/ReportsPage';

// Module 7: Administration & Integration
import { UsersSecurityPage } from './pages/admin/UsersSecurityPage';
import { IntegrationsCentrePage } from './pages/admin/IntegrationsCentrePage';
import { DataMigrationPage } from './pages/admin/DataMigrationPage';
import { SystemMonitoringPage } from './pages/admin/SystemMonitoringPage';

// Proposal Reviewer Screen Index
import { PreviewIndexPage } from './pages/PreviewIndexPage';

const ProtectedLayout: React.FC = () => {
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <AppShell />;
};

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Routes>
          {/* W01 Login */}
          <Route path="/login" element={<LoginPage />} />

          {/* Authenticated Enterprise GIS Application Shell (W02 - W30 + Preview Index) */}
          <Route element={<ProtectedLayout />}>
            <Route path="/" element={<Navigate to="/home" replace />} />
            <Route path="/home" element={<HomePage />} />

            {/* Module 2 */}
            <Route path="/gis/map" element={<UnifiedMapPage />} />
            <Route path="/gis/layers" element={<LayerManagementPage />} />
            <Route path="/gis/query" element={<AdvancedSearchPage />} />
            <Route path="/gis/editing" element={<SpatialEditingPage />} />

            {/* Module 3 */}
            <Route path="/network/viewer" element={<NetworkViewerPage />} />
            <Route path="/network/assets" element={<AssetInventoryPage />} />
            <Route path="/network/tracing" element={<NetworkTracingPage />} />
            <Route path="/network/topology" element={<NetworkTopologyPage />} />

            {/* Module 4 */}
            <Route path="/planning/new-area" element={<NewAreaPlanningPage />} />
            <Route path="/planning/routes" element={<RouteSelectionPage />} />
            <Route path="/planning/coverage" element={<CoveragePlanningPage />} />
            <Route path="/planning/demand" element={<DemandForecastingPage />} />
            <Route path="/planning/capacity" element={<CapacityForecastingPage />} />
            <Route path="/planning/expansion" element={<ExpansionPlanningPage />} />
            <Route path="/planning/prioritization" element={<BuildoutPrioritizationPage />} />
            <Route path="/planning/feasibility" element={<FeasibilityAssessmentPage />} />

            {/* Module 5 */}
            <Route path="/workflows" element={<WorkflowCentrePage />} />
            <Route path="/workflows/planning" element={<PlanningWorkflowsPage />} />
            <Route path="/workflows/engineering" element={<EngineeringWorkflowsPage />} />
            <Route path="/workflows/operations" element={<OperationsWorkflowsPage />} />

            {/* Module 6 */}
            <Route path="/dashboards/executive" element={<ExecutiveDashboardPage />} />
            <Route path="/dashboards/engineering" element={<EngineeringDashboardPage />} />
            <Route path="/dashboards/operations" element={<OperationsDashboardPage />} />
            <Route path="/reports" element={<ReportsPage />} />

            {/* Module 7 */}
            <Route path="/admin/security" element={<UsersSecurityPage />} />
            <Route path="/admin/integrations" element={<IntegrationsCentrePage />} />
            <Route path="/admin/migration" element={<DataMigrationPage />} />
            <Route path="/admin/monitoring" element={<SystemMonitoringPage />} />

            {/* Proposal Reviewer Screen Index */}
            <Route path="/preview-index" element={<PreviewIndexPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
