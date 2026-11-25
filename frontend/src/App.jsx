import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { NotificationProvider } from './context/NotificationContext';
import { TokenProvider } from './context/TokenContext';

import RoleSelector from './components/RoleSelector';
import Navbar from './components/Navbar';
import MobileBottomNav from './components/MobileBottomNav';
import ProtectedRoute from './components/ProtectedRoute';

import CustomerDashboard from './pages/CustomerDashboard';
import BookToken from './pages/BookToken';
import LiveQueueTracking from './pages/LiveQueueTracking';
import QrCheckInPage from './pages/QrCheckInPage';
import TokenHistoryPage from './pages/TokenHistoryPage';
import NotificationsPage from './pages/NotificationsPage';
import StaffDashboard from './pages/StaffDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ServiceManagement from './pages/ServiceManagement';
import Login from './pages/Login';
import Register from './pages/Register';
import ProfilePage from './pages/ProfilePage';
import DemoHubPage from './pages/DemoHubPage';
import TvDisplayBoard from './pages/TvDisplayBoard';

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <SocketProvider>
          <NotificationProvider>
            <TokenProvider>
              <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col font-sans antialiased">
                <RoleSelector />
                <Navbar />
                <main className="flex-1">
                  <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<Navigate to="/customer" replace />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/demo" element={<DemoHubPage />} />
                    <Route path="/tv-display" element={<TvDisplayBoard />} />

                    {/* Customer Protected Routes */}
                    <Route
                      path="/customer"
                      element={
                        <ProtectedRoute allowedRoles={['CUSTOMER', 'USER']}>
                          <CustomerDashboard />
                        </ProtectedRoute>
                      }
                    />
                    <Route path="/dashboard" element={<Navigate to="/customer" replace />} />

                    <Route
                      path="/book"
                      element={
                        <ProtectedRoute allowedRoles={['CUSTOMER', 'USER']}>
                          <BookToken />
                        </ProtectedRoute>
                      }
                    />
                    <Route path="/book-token" element={<Navigate to="/book" replace />} />

                    <Route
                      path="/queue"
                      element={
                        <ProtectedRoute allowedRoles={['CUSTOMER', 'USER', 'STAFF', 'ADMIN']}>
                          <LiveQueueTracking />
                        </ProtectedRoute>
                      }
                    />

                    <Route
                      path="/checkin"
                      element={
                        <ProtectedRoute allowedRoles={['CUSTOMER', 'USER', 'STAFF', 'ADMIN']}>
                          <QrCheckInPage />
                        </ProtectedRoute>
                      }
                    />

                    <Route
                      path="/history"
                      element={
                        <ProtectedRoute allowedRoles={['CUSTOMER', 'USER', 'STAFF', 'ADMIN']}>
                          <TokenHistoryPage />
                        </ProtectedRoute>
                      }
                    />

                    <Route
                      path="/notifications"
                      element={
                        <ProtectedRoute allowedRoles={['CUSTOMER', 'USER', 'STAFF', 'ADMIN']}>
                          <NotificationsPage />
                        </ProtectedRoute>
                      }
                    />

                    <Route
                      path="/profile"
                      element={
                        <ProtectedRoute allowedRoles={['CUSTOMER', 'USER', 'STAFF', 'ADMIN']}>
                          <ProfilePage />
                        </ProtectedRoute>
                      }
                    />

                    {/* Staff Protected Routes */}
                    <Route
                      path="/staff"
                      element={
                        <ProtectedRoute allowedRoles={['STAFF', 'ADMIN']}>
                          <StaffDashboard />
                        </ProtectedRoute>
                      }
                    />

                    {/* Admin Protected Routes */}
                    <Route
                      path="/admin"
                      element={
                        <ProtectedRoute allowedRoles={['ADMIN']}>
                          <AdminDashboard />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/services"
                      element={
                        <ProtectedRoute allowedRoles={['ADMIN']}>
                          <ServiceManagement />
                        </ProtectedRoute>
                      }
                    />

                    {/* Fallback Catch-All Route */}
                    <Route path="*" element={<Navigate to="/customer" replace />} />
                  </Routes>
                </main>
                <MobileBottomNav />
                <footer className="hidden md:block bg-white border-t border-slate-200 py-4 px-4 text-center text-xs text-slate-500">
                  <p>SmartQ — Real-Time Digital Queue Management System</p>
                </footer>
              </div>
            </TokenProvider>
          </NotificationProvider>
        </SocketProvider>
      </AuthProvider>
    </Router>
  );
}
