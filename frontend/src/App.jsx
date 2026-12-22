import React from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { AdminLayout } from './components/layout/AdminLayout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { ToastContainer } from './components/common/ToastContainer';

import { HomePage } from './pages/passenger/HomePage';
import { StationsPage } from './pages/passenger/StationsPage';
import { MapNavigatePage } from './pages/passenger/MapNavigatePage';
import { TrainsPage } from './pages/passenger/TrainsPage';
import { CatchTrainPage } from './pages/passenger/CatchTrainPage';
import { QrCheckpointPage } from './pages/passenger/QrCheckpointPage';
import { AlertsPage } from './pages/passenger/AlertsPage';
import { EmergencyPage } from './pages/passenger/EmergencyPage';
import { LoginPage } from './pages/passenger/LoginPage';
import { RegisterPage } from './pages/passenger/RegisterPage';
import { ProfilePage } from './pages/passenger/ProfilePage';

import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminStationsPage } from './pages/admin/AdminStationsPage';
import { AdminPlatformsPage } from './pages/admin/AdminPlatformsPage';
import { AdminMapNodesPage } from './pages/admin/AdminMapNodesPage';
import { AdminBlockedPathsPage } from './pages/admin/AdminBlockedPathsPage';
import { AdminTrainsPage } from './pages/admin/AdminTrainsPage';
import { AdminAlertsPage } from './pages/admin/AdminAlertsPage';
import { AdminEmergenciesPage } from './pages/admin/AdminEmergenciesPage';
import { AdminFacilitiesPage } from './pages/admin/AdminFacilitiesPage';
import { AdminAccessibilityPage } from './pages/admin/AdminAccessibilityPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';

function PassengerShell() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <>
      <Routes>
        {/* Public Passenger Portal */}
        <Route element={<PassengerShell />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/stations" element={<StationsPage />} />
          <Route path="/navigate" element={<MapNavigatePage />} />
          <Route path="/trains" element={<TrainsPage />} />
          <Route path="/catch-train" element={<CatchTrainPage />} />
          <Route path="/qr-checkpoints" element={<QrCheckpointPage />} />
          <Route path="/alerts" element={<AlertsPage />} />
          <Route path="/emergency" element={<EmergencyPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* Admin Auth */}
        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* Protected Admin Portal */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboardPage />} />
          <Route path="stations" element={<AdminStationsPage />} />
          <Route path="platforms" element={<AdminPlatformsPage />} />
          <Route path="nodes" element={<AdminMapNodesPage />} />
          <Route path="blocked-paths" element={<AdminBlockedPathsPage />} />
          <Route path="trains" element={<AdminTrainsPage />} />
          <Route path="alerts" element={<AdminAlertsPage />} />
          <Route path="emergencies" element={<AdminEmergenciesPage />} />
          <Route path="facilities" element={<AdminFacilitiesPage />} />
          <Route path="accessibility" element={<AdminAccessibilityPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="analytics" element={<AdminAnalyticsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastContainer />
    </>
  );
}
