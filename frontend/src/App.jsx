import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import MonitorDashboard from './pages/MonitorDashboard';
import GPSMapPage from './components/GPSMapPage';
import AnalyticsPage from './components/AnalyticsPage';
import ServoControlPage from './pages/ServoControlPage';
import SettingsPage from './pages/SettingsPage';
import ProtectedRoute from './components/ProtectedRoute';
import GlobalLayout from './components/GlobalLayout';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/monitor" element={
          <ProtectedRoute allowedRoles={['admin','monitor']}>
            <GlobalLayout><MonitorDashboard /></GlobalLayout>
          </ProtectedRoute>
        } />
        <Route path="/gps" element={
          <ProtectedRoute allowedRoles={['admin','monitor']}>
            <GlobalLayout><GPSMapPage /></GlobalLayout>
          </ProtectedRoute>
        } />
        <Route path="/analytics" element={
          <ProtectedRoute allowedRoles={['admin','monitor']}>
            <GlobalLayout><AnalyticsPage /></GlobalLayout>
          </ProtectedRoute>
        } />
        <Route path="/servo" element={
          <ProtectedRoute allowedRoles={['admin','monitor']}>
            <GlobalLayout><ServoControlPage /></GlobalLayout>
          </ProtectedRoute>
        } />
        <Route path="/settings" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <GlobalLayout><SettingsPage /></GlobalLayout>
          </ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
