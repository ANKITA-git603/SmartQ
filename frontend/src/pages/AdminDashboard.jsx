import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from 'recharts';
import { TrendingUp, Clock, Users, CheckCircle2, ShieldCheck, Download, Lightbulb } from 'lucide-react';

export default function AdminDashboard() {
  const statistics = {
    totalTokens: 248,
    completed: 207,
    waiting: 18,
    cancelled: 12,
    avgWait: '18 min',
    avgServiceTime: '5.4 min',
    peakHour: '11:00 AM',
    completionRate: '83.5%'
  };

  const queueVolumeData = [
    { hour: '9 AM', volume: 14 },
    { hour: '10 AM', volume: 48 },
    { hour: '11 AM', volume: 62 },
    { hour: '12 PM', volume: 41 },
    { hour: '1 PM', volume: 22 },
    { hour: '2 PM', volume: 35 },
    { hour: '3 PM', volume: 26 },
    { hour: '4 PM', volume: 15 }
  ];

  const counterUtilizationData = [
    { counter: 'Counter 1', tokens: 84 },
    { counter: 'Counter 2', tokens: 68 },
    { counter: 'Counter 3', tokens: 55 }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Admin Overview</h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">Date: August 14, 2026</p>
        </div>

        <button
          onClick={() => window.open('/api/analytics/export', '_blank')}
          className="saas-button-primary text-xs flex items-center gap-2 shadow-sm"
        >
          <Download className="w-4 h-4" /> Export Report CSV
        </button>
      </div>

      {/* Statistics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-card">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Tokens</span>
          <h3 className="text-3xl font-extrabold text-slate-900 mt-1">{statistics.totalTokens}</h3>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-card">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Completed</span>
          <h3 className="text-3xl font-extrabold text-emerald-600 mt-1">{statistics.completed}</h3>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-card">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Waiting</span>
          <h3 className="text-3xl font-extrabold text-amber-600 mt-1">{statistics.waiting}</h3>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-card">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Cancelled</span>
          <h3 className="text-3xl font-extrabold text-rose-600 mt-1">{statistics.cancelled}</h3>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-card">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Average Wait</span>
          <h3 className="text-3xl font-extrabold text-blue-600 mt-1">{statistics.avgWait}</h3>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Queue Volume by Hour */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-card">
          <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center justify-between">
            <span>Queue Volume by Hour</span>
            <span className="text-xs text-slate-500 font-normal">Today</span>
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={queueVolumeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="hour" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', color: '#0f172a' }} />
                <Bar dataKey="volume" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Counter Utilization */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-card">
          <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center justify-between">
            <span>Counter Performance (Completed Tokens)</span>
            <span className="text-xs text-slate-500 font-normal">Today</span>
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={counterUtilizationData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="counter" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', color: '#0f172a' }} />
                <Bar dataKey="tokens" fill="#06b6d4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Analytics Insights Panel (Page 9 Specification) */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-card">
        <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-amber-500" /> Queue Analytics & Optimization Insights
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
            <span className="text-xs font-semibold text-slate-500 uppercase">Avg Wait Time</span>
            <p className="text-xl font-extrabold text-blue-600 mt-0.5">{statistics.avgWait}</p>
          </div>
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
            <span className="text-xs font-semibold text-slate-500 uppercase">Avg Service Time</span>
            <p className="text-xl font-extrabold text-emerald-600 mt-0.5">{statistics.avgServiceTime}</p>
          </div>
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
            <span className="text-xs font-semibold text-slate-500 uppercase">Peak Hour</span>
            <p className="text-xl font-extrabold text-slate-900 mt-0.5">{statistics.peakHour}</p>
          </div>
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
            <span className="text-xs font-semibold text-slate-500 uppercase">Completion Rate</span>
            <p className="text-xl font-extrabold text-cyan-600 mt-0.5">{statistics.completionRate}</p>
          </div>
        </div>

        <div className="bg-blue-50/60 border border-blue-200 rounded-lg p-4 space-y-2 text-xs font-medium text-blue-900">
          <p className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-600"></span>
            Peak queue activity occurs between 10:30 AM and 12:30 PM.
          </p>
          <p className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-600"></span>
            Counter 2 has the lowest average service time (4.5 min).
          </p>
        </div>
      </div>
    </div>
  );
}
