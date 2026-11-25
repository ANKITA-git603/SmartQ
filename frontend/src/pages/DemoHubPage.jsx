import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sparkles, User, UserCheck, ShieldCheck, ArrowRight, Play, CheckCircle2, Ticket, Clock, Building2 } from 'lucide-react';

export default function DemoHubPage() {
  const navigate = useNavigate();
  const { loginDemoUser } = useAuth();

  const handleLaunchDemo = (role) => {
    loginDemoUser(role);
    if (role === 'ADMIN') navigate('/admin');
    else if (role === 'STAFF') navigate('/staff');
    else navigate('/customer');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 pb-24">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold mb-3">
          <Sparkles className="w-4 h-4 text-blue-600 animate-pulse" /> Live Interactive Demo Hub
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          SmartQ Live Browser Demonstration
        </h1>
        <p className="text-sm text-slate-500 mt-2 max-w-xl mx-auto">
          Select a role to test the complete real-time queue management lifecycle in your browser.
        </p>
      </div>

      {/* Role Selection Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {/* Customer Demo */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-card hover:shadow-lg transition flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4 border border-blue-100">
              <User className="w-6 h-6" />
            </div>
            <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">Role 01</span>
            <h3 className="text-xl font-bold text-slate-900 mt-0.5">Customer / Student</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Book digital tokens, view live position & wait times, generate QR check-in passes, and track status.
            </p>

            <div className="mt-4 pt-4 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span className="text-slate-400">Name:</span>
                <span className="font-bold text-slate-800">Ankita Gupta</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Email:</span>
                <span className="font-mono text-slate-700">student.demo@smartq.local</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => handleLaunchDemo('CUSTOMER')}
            className="saas-button-primary w-full py-3 text-xs font-bold shadow-md mt-6 flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Launch Customer Demo</span>
          </button>
        </div>

        {/* Staff Demo */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-card hover:shadow-lg transition flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4 border border-emerald-100">
              <UserCheck className="w-6 h-6" />
            </div>
            <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">Role 02</span>
            <h3 className="text-xl font-bold text-slate-900 mt-0.5">Staff Operator</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Call next customer, start service, complete tokens, skip, and manage assigned counter queues.
            </p>

            <div className="mt-4 pt-4 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span className="text-slate-400">Name:</span>
                <span className="font-bold text-slate-800">Rajesh Kumar</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Counter:</span>
                <span className="font-bold text-emerald-700">Counter 2</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => handleLaunchDemo('STAFF')}
            className="w-full py-3 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-md mt-6 flex items-center justify-center gap-2 transition"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Launch Staff Demo</span>
          </button>
        </div>

        {/* Admin Demo */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-card hover:shadow-lg transition flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center mb-4 border border-cyan-100">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <span className="text-[11px] font-bold text-cyan-600 uppercase tracking-wider">Role 03</span>
            <h3 className="text-xl font-bold text-slate-900 mt-0.5">System Admin</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Branch management, service configuration, counter assignments, and analytics insights.
            </p>

            <div className="mt-4 pt-4 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span className="text-slate-400">Name:</span>
                <span className="font-bold text-slate-800">SmartQ Admin</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Email:</span>
                <span className="font-mono text-slate-700">admin.demo@smartq.local</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => handleLaunchDemo('ADMIN')}
            className="w-full py-3 text-xs font-bold rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white shadow-md mt-6 flex items-center justify-center gap-2 transition"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Launch Admin Demo</span>
          </button>
        </div>
      </div>

      {/* Guided Walkthrough Steps */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-card">
        <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-blue-600" /> Recommended Live Testing Steps
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <span className="font-bold text-blue-600">Step 1:</span> Launch <strong>Customer Demo</strong> and book a token for <em>Bonafide Certificate</em>.
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <span className="font-bold text-blue-600">Step 2:</span> Open QR Check-In Pass or tap <em>Instant Self Check-In</em>.
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <span className="font-bold text-blue-600">Step 3:</span> Open new tab / switch to <strong>Staff Demo</strong> to call & process token.
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <span className="font-bold text-blue-600">Step 4:</span> Return to Customer view to verify real-time status transitions.
          </div>
        </div>
      </div>
    </div>
  );
}
