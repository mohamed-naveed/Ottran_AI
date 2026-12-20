import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import DashboardLayout from './components/DashboardLayout';
import OverviewPage from './pages/OverviewPage';
import LiveCamerasPage from './pages/LiveCamerasPage';
import CameraManagementPage from './pages/CameraManagementPage';
import IncidentTimelinePage from './pages/IncidentTimelinePage';
import CrowdPage from './pages/CrowdPage';
import MissingPersonsPage from './pages/MissingPersonsPage';
import AlertsPage from './pages/AlertsPage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem('ottran_token');
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<OverviewPage />} />
          <Route path="live-cameras" element={<LiveCamerasPage />} />
          <Route path="camera-management" element={<CameraManagementPage />} />
          <Route path="timeline" element={<IncidentTimelinePage />} />
          <Route path="crowd" element={<CrowdPage />} />
          <Route path="missing-persons" element={<MissingPersonsPage />} />
          <Route path="alerts" element={<AlertsPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
