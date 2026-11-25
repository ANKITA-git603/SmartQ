import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useToken } from '../context/TokenContext';
import { Building2, Layers, Clock, AlertCircle, CheckCircle2, User, Ticket, Plus } from 'lucide-react';

export default function LiveQueueTracking() {
  const { activeToken } = useToken();
  const navigate = useNavigate();

  const isTokenActive = activeToken && ['BOOKED', 'CHECKED_IN', 'WAITING', 'CALLED', 'IN_SERVICE'].includes(activeToken.status);

  const prefix = isTokenActive ? (activeToken.tokenNumber?.split('-')[0] || 'A') : 'A';
  const numPart = isTokenActive ? parseInt(activeToken.tokenNumber?.split('-')[1] || '18', 10) : 18;

  const queueStack = isTokenActive ? [
    { tokenNumber: `${prefix}-${String(Math.max(1, numPart - 3)).padStart(3, '0')}`, label: 'Currently Serving', isCurrent: true, isUser: false },
    { tokenNumber: `${prefix}-${String(Math.max(1, numPart - 2)).padStart(3, '0')}`, label: 'Waiting', isCurrent: false, isUser: false },
    { tokenNumber: `${prefix}-${String(Math.max(1, numPart - 1)).padStart(3, '0')}`, label: 'Waiting', isCurrent: false, isUser: false },
    { tokenNumber: activeToken.tokenNumber, label: `${activeToken.status} (YOU)`, isCurrent: false, isUser: true },
    { tokenNumber: `${prefix}-${String(numPart + 1).padStart(3, '0')}`, label: 'Waiting', isCurrent: false, isUser: false },
  ] : [];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Live Queue Tracking</h1>
          <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
            <span className="flex items-center gap-1 font-medium text-slate-700">
              <Building2 className="w-3.5 h-3.5 text-blue-600" /> {activeToken?.branchName || 'Oriental College of Technology'}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 font-medium text-slate-700">
              <Layers className="w-3.5 h-3.5 text-blue-600" /> {activeToken?.serviceName || 'Bonafide Certificate'}
            </span>
          </div>
        </div>

        {/* Real-time indicator */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          Live updates enabled
        </div>
      </div>

      {isTokenActive ? (
        <>
          {/* Notification Alert */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex items-start gap-3 shadow-sm">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-amber-900 uppercase tracking-wider">Turn Approaching Alert</h4>
              <p className="text-sm font-medium text-amber-800 mt-0.5">
                Your turn is approaching. Please remain near {activeToken.counterNumber || 'Counter 2'}.
              </p>
            </div>
          </div>

          {/* Large Current Status Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-card mb-8">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
              <div className="border-r border-slate-100 last:border-r-0">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Now Serving</span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-emerald-600 tracking-tight mt-1">
                  {activeToken.nowServing || `${prefix}-015`}
                </h2>
              </div>

              <div className="border-r border-slate-100 last:border-r-0">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Your Token</span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-blue-600 tracking-tight mt-1">{activeToken.tokenNumber}</h2>
              </div>

              <div className="border-r border-slate-100 last:border-r-0">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">People Ahead</span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-1">{activeToken.peopleAhead ?? 3}</h2>
              </div>

              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Estimated Wait</span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-blue-600 tracking-tight mt-1">
                  {activeToken.estimatedWaitTime ?? 12} <span className="text-xs font-normal text-slate-500">MIN</span>
                </h2>
              </div>
            </div>
          </div>

          {/* Vertical Queue Stack Visualization */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-card">
            <h3 className="text-base font-bold text-slate-900 mb-4 pb-3 border-b border-slate-100">
              Queue Position Visualization
            </h3>

            <div className="space-y-3">
              {queueStack.map((item) => (
                <div
                  key={item.tokenNumber}
                  className={`p-4 rounded-xl border flex items-center justify-between transition ${
                    item.isUser
                      ? 'bg-blue-50 border-blue-400 shadow-sm ring-1 ring-blue-400/20'
                      : item.isCurrent
                      ? 'bg-emerald-50 border-emerald-300'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`text-xl font-black ${item.isUser ? 'text-blue-700' : 'text-slate-900'}`}>
                      {item.tokenNumber}
                    </span>
                    {item.isUser && (
                      <span className="px-2.5 py-0.5 rounded text-xs font-bold bg-blue-600 text-white uppercase tracking-wider">
                        YOU
                      </span>
                    )}
                  </div>

                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    item.isCurrent
                      ? 'bg-emerald-100 text-emerald-800'
                      : item.isUser
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-slate-100 text-slate-600'
                  }`}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        /* Empty State */
        <div className="bg-white border border-slate-200 rounded-xl p-12 shadow-card text-center">
          <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
            <Ticket className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-bold text-slate-900">No Active Queue</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            You do not have any active tokens to track right now. Book a new token to see live queue position updates.
          </p>
          <div className="mt-6">
            <button
              onClick={() => navigate('/book')}
              className="saas-button-primary px-8 py-3 text-sm shadow-md inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Book a Token</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
