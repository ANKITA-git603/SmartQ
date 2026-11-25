import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Ticket, ShieldCheck, Tv, BarChart3, Clock, Zap, QrCode, Bell, ChevronRight, Layers } from 'lucide-react';

export default function Home() {
  const { switchDemoRole } = useAuth();
  const navigate = useNavigate();

  const handleLaunch = (role, path) => {
    switchDemoRole(role);
    navigate(path);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Hero Section */}
      <div className="text-center max-w-3xl mx-auto py-12">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-semibold mb-6 glow-indigo">
          <Zap className="w-4 h-4 text-indigo-400" /> Real-Time Queue & Predictive Wait Time System
        </div>
        <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-tight">
          No More Standing in Line. <br />
          <span className="text-gradient">Queue Smartly with SmartQ.</span>
        </h1>
        <p className="text-slate-400 text-base sm:text-lg mt-6 leading-relaxed">
          Book digital tokens from anywhere, track your queue position live, get dynamic AI-powered wait estimations, check in with QR codes, and receive instant turn alerts.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 mt-8">
          <Link
            to="/book"
            className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm shadow-xl hover:shadow-indigo-500/25 transition-all flex items-center gap-2"
          >
            <Ticket className="w-4 h-4" /> Book Digital Token Now
          </Link>

          <Link
            to="/customer"
            className="px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm border border-slate-700 transition flex items-center gap-2"
          >
            <span>Track Live Queue</span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </Link>
        </div>
      </div>

      {/* Role Launch Portals */}
      <div className="my-16">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-white">Experience SmartQ Across All Roles</h2>
          <p className="text-slate-400 text-sm mt-1">Select a portal below for instant 1-click evaluation</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Customer Portal */}
          <div
            onClick={() => handleLaunch('USER', '/customer')}
            className="glass-panel p-6 rounded-2xl cursor-pointer hover:border-indigo-500/50 hover:scale-[1.02] transition-all duration-300 group"
          >
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center mb-4 group-hover:bg-indigo-600 group-hover:text-white transition">
              <Ticket className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Student / User Portal</h3>
            <p className="text-slate-400 text-xs mt-2 leading-relaxed">
              Book digital tokens, monitor live queue position, view estimated wait times, get QR check-in pass & turn notifications.
            </p>
            <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-indigo-400 group-hover:text-indigo-300">
              <span>Launch User Portal</span> <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Staff Dashboard */}
          <div
            onClick={() => handleLaunch('STAFF', '/staff')}
            className="glass-panel p-6 rounded-2xl cursor-pointer hover:border-emerald-500/50 hover:scale-[1.02] transition-all duration-300 group"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center mb-4 group-hover:bg-emerald-600 group-hover:text-white transition">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Staff Counter Dashboard</h3>
            <p className="text-slate-400 text-xs mt-2 leading-relaxed">
              Counter operator control center. Call next token, start/complete service, skip, recall, and manage counter status.
            </p>
            <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-emerald-400 group-hover:text-emerald-300">
              <span>Launch Staff Station</span> <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Public TV Board */}
          <div
            onClick={() => navigate('/tv-display')}
            className="glass-panel p-6 rounded-2xl cursor-pointer hover:border-amber-500/50 hover:scale-[1.02] transition-all duration-300 group"
          >
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center mb-4 group-hover:bg-amber-600 group-hover:text-white transition">
              <Tv className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Public TV Display Board</h3>
            <p className="text-slate-400 text-xs mt-2 leading-relaxed">
              Digital waiting room display board with real-time token list, large current callout, and Web Speech audio synthesizer.
            </p>
            <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-amber-400 group-hover:text-amber-300">
              <span>Open TV Signage Board</span> <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Admin Analytics */}
          <div
            onClick={() => handleLaunch('ADMIN', '/admin')}
            className="glass-panel p-6 rounded-2xl cursor-pointer hover:border-purple-500/50 hover:scale-[1.02] transition-all duration-300 group"
          >
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center justify-center mb-4 group-hover:bg-purple-600 group-hover:text-white transition">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Admin & Analytics</h3>
            <p className="text-slate-400 text-xs mt-2 leading-relaxed">
              Branch & service management, counter assignment, token limits, peak hours analytics charts & CSV export.
            </p>
            <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-purple-400 group-hover:text-purple-300">
              <span>Launch Admin Dashboard</span> <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </div>

      {/* Feature Highlights Grid */}
      <div className="my-16 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800">
          <Clock className="w-8 h-8 text-indigo-400 mb-3" />
          <h4 className="text-base font-bold text-white">Dynamic AI Wait Estimation</h4>
          <p className="text-slate-400 text-xs mt-2 leading-relaxed">
            Calculates wait time based on actual completion rates, active counter velocity, and time-of-day peak multipliers.
          </p>
        </div>

        <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800">
          <QrCode className="w-8 h-8 text-emerald-400 mb-3" />
          <h4 className="text-base font-bold text-white">QR Code Check-In</h4>
          <p className="text-slate-400 text-xs mt-2 leading-relaxed">
            Users scan unique token QR codes upon arrival to switch status to Checked-In, prioritizing actual present visitors.
          </p>
        </div>

        <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800">
          <Bell className="w-8 h-8 text-amber-400 mb-3" />
          <h4 className="text-base font-bold text-white">Audio & Web Notifications</h4>
          <p className="text-slate-400 text-xs mt-2 leading-relaxed">
            Broadcasts Web Speech voice announcements on TV displays and pushes browser alerts when turn is approaching.
          </p>
        </div>
      </div>
    </div>
  );
}
