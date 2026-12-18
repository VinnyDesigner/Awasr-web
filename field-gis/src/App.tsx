import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { useFieldStore } from './store/useFieldStore';
import { MobileShell } from './components/MobileShell';
import { FieldLoginPage } from './pages/FieldLoginPage';
import { FieldHomePage } from './pages/FieldHomePage';
import { FieldTasksPage } from './pages/FieldTasksPage';
import { FieldMapPage } from './pages/FieldMapPage';
import { AssetVerifyPage } from './pages/AssetVerifyPage';
import { CaptureAssetPage } from './pages/CaptureAssetPage';
import { FieldSurveyPage } from './pages/FieldSurveyPage';
import { AsBuiltCollectionPage } from './pages/AsBuiltCollectionPage';
import EvidenceCapturePage from './pages/EvidenceCapturePage';
import OfflineSyncPage from './pages/OfflineSyncPage';
import FieldProfilePage from './pages/FieldProfilePage';
import FieldDirectoryPage from './pages/FieldDirectoryPage';

function ProtectedMobileShell() {
  const { isAuthenticated, hydrated } = useFieldStore();
  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F7FB] text-slate-600 text-[13px] font-medium">
        Initializing offline GIS workspace...
      </div>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <MobileShell />;
}

export default function App() {
  const { isAuthenticated } = useFieldStore();

  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={<Navigate to={isAuthenticated ? '/home' : '/login'} replace />}
          />
          <Route path="/login" element={<FieldLoginPage />} />

          <Route element={<ProtectedMobileShell />}>
            <Route path="/home" element={<FieldHomePage />} />
            <Route path="/tasks" element={<FieldTasksPage />} />
            <Route path="/map" element={<FieldMapPage />} />
            <Route path="/assets/:id" element={<AssetVerifyPage />} />
            <Route path="/capture/asset" element={<CaptureAssetPage />} />
            <Route path="/surveys/:id" element={<FieldSurveyPage />} />
            <Route path="/capture/as-built" element={<AsBuiltCollectionPage />} />
            <Route path="/capture/evidence" element={<EvidenceCapturePage />} />
            <Route path="/sync" element={<OfflineSyncPage />} />
            <Route path="/profile" element={<FieldProfilePage />} />
            <Route path="/directory" element={<FieldDirectoryPage />} />
          </Route>

          <Route
            path="*"
            element={<Navigate to={isAuthenticated ? '/home' : '/login'} replace />}
          />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}
