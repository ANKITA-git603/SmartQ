import React from 'react';
import { Clock, Users, QrCode, CheckCircle2, AlertCircle, ArrowRight, XCircle } from 'lucide-react';

export default function TokenCard({ token, onOpenQr, onCheckIn, onCancel }) {
  if (!token) return null;

  const getStatusBadge = (status) => {
    switch (status) {
      case 'BOOKED':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/30"><Clock className="w-3 h-3" /> Booked</span>;
      case 'CHECKED_IN':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-500/10 text-indigo-400 border border-indigo-500/30"><CheckCircle2 className="w-3 h-3" /> Checked In</span>;
      case 'WAITING':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/30 animate-pulse"><Clock className="w-3 h-3" /> Waiting in Queue</span>;
      case 'CALLED':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-purple-500/20 text-purple-300 border border-purple-500/50 glow-indigo font-bold"><AlertCircle className="w-3 h-3 animate-bounce" /> CALLED - Proceed to Counter</span>;
      case 'IN_SERVICE':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 glow-emerald font-bold"><CheckCircle2 className="w-3 h-3 animate-spin" /> In Service Now</span>;
      case 'COMPLETED':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"><CheckCircle2 className="w-3 h-3" /> Completed</span>;
      case 'SKIPPED':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-500/20 text-slate-400 border border-slate-500/30">Skipped</span>;
      case 'CANCELLED':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20"><XCircle className="w-3 h-3" /> Cancelled</span>;
      default:
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-300">{status}</span>;
    }
  };

  return (
    <div className={`rounded-2xl p-6 transition-all duration-300 ${
      token.status === 'CALLED' || token.status === 'IN_SERVICE'
        ? 'bg-gradient-to-br from-indigo-950/90 via-slate-900 to-purple-950/90 border-2 border-indigo-500 shadow-2xl scale-[1.02]'
        : 'glass-panel hover:border-slate-700'
    }`}>
      {/* Top Header */}
      <div className="flex items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">{token.serviceName}</p>
          <h3 className="text-3xl font-extrabold text-white tracking-tight mt-1">{token.tokenNumber}</h3>
        </div>
        <div>{getStatusBadge(token.status)}</div>
      </div>

      {/* Main Wait & Counter Metrics */}
      <div className="grid grid-cols-2 gap-4 my-5">
        <div className="bg-slate-900/60 rounded-xl p-3.5 border border-slate-800 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-slate-400 font-medium uppercase">People Ahead</p>
            <p className="text-xl font-bold text-slate-100">{token.peopleAhead ?? 0} <span className="text-xs font-normal text-slate-400">ahead</span></p>
          </div>
        </div>

        <div className="bg-slate-900/60 rounded-xl p-3.5 border border-slate-800 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-slate-400 font-medium uppercase">Est. Wait Time</p>
            <p className="text-xl font-bold text-slate-100">{token.estimatedWaitTime ?? 0} <span className="text-xs font-normal text-slate-400">mins</span></p>
          </div>
        </div>
      </div>

      {/* Counter Designation if Called */}
      {token.counterNumber && (
        <div className="bg-indigo-900/40 border border-indigo-500/40 rounded-xl p-3 mb-5 flex items-center justify-between">
          <span className="text-xs font-medium text-indigo-300">Assigned Counter:</span>
          <span className="text-base font-extrabold text-white bg-indigo-600 px-3 py-1 rounded-lg">{token.counterNumber}</span>
        </div>
      )}

      {/* Footer Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          onClick={() => onOpenQr && onOpenQr(token)}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
        >
          <QrCode className="w-4 h-4 text-indigo-400" />
          <span>View QR Pass</span>
        </button>

        <div className="flex items-center gap-2">
          {(token.status === 'BOOKED' || token.status === 'WAITING') && (
            <button
              onClick={() => onCheckIn && onCheckIn(token._id)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md transition"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>QR Check In</span>
            </button>
          )}

          {token.status !== 'COMPLETED' && token.status !== 'CANCELLED' && (
            <button
              onClick={() => onCancel && onCancel(token._id)}
              className="px-3 py-2 rounded-xl text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 text-xs font-medium transition"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
