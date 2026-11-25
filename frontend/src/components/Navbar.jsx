import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Layers, Bell, Ticket, Clock, User, QrCode, Monitor, BarChart3, ChevronDown, Sparkles } from 'lucide-react';
import ProfileModal from './ProfileModal';

export default function Navbar() {
  const { user } = useAuth();
  const location = useLocation();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-30 px-4 sm:px-8 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Left: SmartQ Logo & Brand */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center shadow-sm">
                <Layers className="w-5 h-5 text-white" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-xl tracking-tight text-slate-900">Smart<span className="text-blue-600">Q</span></span>
              </div>
            </Link>

            {/* Center Navigation Links */}
            <div className="hidden md:flex items-center gap-1">
              <Link
                to="/customer"
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                  isActive('/customer')
                    ? 'bg-blue-50 text-blue-600 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                Dashboard
              </Link>

              <Link
                to="/book"
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                  isActive('/book')
                    ? 'bg-blue-50 text-blue-600 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                Book Token
              </Link>

              <Link
                to="/queue"
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                  isActive('/queue')
                    ? 'bg-blue-50 text-blue-600 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                My Queue
              </Link>

              <Link
                to="/checkin"
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                  isActive('/checkin')
                    ? 'bg-blue-50 text-blue-600 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                Check In
              </Link>

              <Link
                to="/history"
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                  isActive('/history')
                    ? 'bg-blue-50 text-blue-600 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                History
              </Link>

              {user?.role === 'STAFF' && (
                <Link
                  to="/staff"
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                    isActive('/staff')
                      ? 'bg-emerald-50 text-emerald-700 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  Staff Portal
                </Link>
              )}

              {user?.role === 'ADMIN' && (
                <Link
                  to="/admin"
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                    isActive('/admin')
                      ? 'bg-cyan-50 text-cyan-700 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  Admin & Analytics
                </Link>
              )}
            </div>
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-3">
            <Link to="/demo" className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold hover:bg-amber-100 transition">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Demo Hub
            </Link>

            {/* Notification Bell */}
            <Link to="/notifications" className="relative p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-600"></span>
            </Link>

            {user ? (
              /* User Profile Avatar Launcher */
              <button
                onClick={() => setIsProfileOpen(true)}
                className="flex items-center gap-3 pl-3 border-l border-slate-200 hover:bg-slate-50 p-1.5 rounded-lg transition"
              >
                <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-600 font-bold flex items-center justify-center text-sm border border-blue-200">
                  {user.name ? user.name.slice(0, 2).toUpperCase() : 'AG'}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-semibold text-slate-900 leading-tight">{user.name}</p>
                  <p className="text-xs text-slate-500 font-normal">
                    {user.role === 'USER' || user.role === 'CUSTOMER' ? 'Customer' : user.role}
                  </p>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-400 hidden sm:block" />
              </button>
            ) : (
              <Link
                to="/login"
                className="saas-button-primary px-4 py-2 text-xs shadow-sm"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Profile Modal */}
      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
      />
    </>
  );
}
