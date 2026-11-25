import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToken } from '../context/TokenContext';
import { Ticket, QrCode, Clock, CheckCircle2, ChevronRight, AlertCircle, Building2, User, RefreshCw, XCircle, Plus } from 'lucide-react';
import QrModal from '../components/QrModal';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const { activeToken, cancelToken, checkInToken } = useToken();
  const navigate = useNavigate();

  const [showQrModal, setShowQrModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

  // Dynamic status check
  const isTokenActive = activeToken && ['BOOKED', 'CHECKED_IN', 'WAITING', 'CALLED', 'IN_SERVICE'].includes(activeToken.status);

  // Construct dynamic queue snapshot centered around active token
  const prefix = activeToken ? (activeToken.tokenNumber?.split('-')[0] || 'A') : 'A';
  const numPart = activeToken ? parseInt(activeToken.tokenNumber?.split('-')[1] || '18', 10) : 18;

  const queueList = isTokenActive ? [
    { tokenNumber: `${prefix}-${String(Math.max(1, numPart - 3)).padStart(3, '0')}`, status: 'NOW SERVING', isUser: false, counter: activeToken.counterNumber || 'Counter 2' },
    { tokenNumber: `${prefix}-${String(Math.max(1, numPart - 2)).padStart(3, '0')}`, status: 'WAITING', isUser: false },
    { tokenNumber: `${prefix}-${String(Math.max(1, numPart - 1)).padStart(3, '0')}`, status: 'WAITING', isUser: false },
    { tokenNumber: activeToken.tokenNumber, status: `${activeToken.status} (YOU)`, isUser: true },
    { tokenNumber: `${prefix}-${String(numPart + 1).padStart(3, '0')}`, status: 'WAITING', isUser: false },
    { tokenNumber: `${prefix}-${String(numPart + 2).padStart(3, '0')}`, status: 'WAITING', isUser: false }
  ] : [
    { tokenNumber: 'A-015', status: 'NOW SERVING', isUser: false, counter: 'Counter 2' },
    { tokenNumber: 'A-016', status: 'WAITING', isUser: false },
    { tokenNumber: 'A-017', status: 'WAITING', isUser: false },
    { tokenNumber: 'A-018', status: 'WAITING', isUser: false },
    { tokenNumber: 'A-019', status: 'WAITING', isUser: false }
  ];

  const handleCancelConfirm = () => {
    if (activeToken) {
      cancelToken(activeToken._id);
    }
    setShowCancelModal(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20">
      {/* Page Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Good morning, <span className="text-blue-600">{user?.name ? user.name.split(' ')[0] : 'Ankita'}</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1 font-normal">
            Manage your digital queue tokens without standing in physical lines.
          </p>
        </div>

        {!isTokenActive && (
          <button
            onClick={() => navigate('/book')}
            className="saas-button-primary shadow-md flex items-center gap-2 text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Book a Token</span>
          </button>
        )}
      </div>

      {/* ACTIVE TOKEN OR EMPTY STATE CARD */}
      {isTokenActive ? (
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-card mb-8 animate-fade-in">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">My Active Token</span>
              <div className="flex items-center gap-3 mt-1">
                <h2 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight">{activeToken.tokenNumber}</h2>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                  activeToken.status === 'CHECKED_IN'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : activeToken.status === 'CALLED'
                    ? 'bg-purple-50 text-purple-700 border-purple-200 animate-pulse'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}>
                  {activeToken.status}
                </span>
              </div>
              <p className="text-sm font-semibold text-slate-700 mt-1">{activeToken.serviceName}</p>
              <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                <Building2 className="w-3.5 h-3.5 text-slate-400" /> {activeToken.branchName}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => navigate('/queue')}
                className="saas-button-primary flex items-center gap-2 text-sm shadow-sm"
              >
                <span>View Live Queue</span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => setShowQrModal(true)}
                className="saas-button-secondary flex items-center gap-2 text-sm"
              >
                <QrCode className="w-4 h-4 text-blue-600" />
                <span>View QR</span>
              </button>

              <button
                onClick={() => setShowCancelModal(true)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-rose-200 transition"
              >
                Cancel Token
              </button>
            </div>
          </div>

          {/* Metrics Grid inside Card */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
              <span className="text-xs font-medium text-slate-500 uppercase">People Before You</span>
              <p className="text-2xl font-extrabold text-slate-900 mt-0.5">{activeToken.peopleAhead ?? 3}</p>
            </div>

            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
              <span className="text-xs font-medium text-slate-500 uppercase">Estimated Wait</span>
              <p className="text-2xl font-extrabold text-blue-600 mt-0.5">{activeToken.estimatedWaitTime ?? 12} <span className="text-xs font-normal text-slate-500">min</span></p>
            </div>

            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
              <span className="text-xs font-medium text-slate-500 uppercase">Now Serving</span>
              <p className="text-2xl font-extrabold text-emerald-600 mt-0.5">{activeToken.nowServing || `${prefix}-015`}</p>
            </div>

            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
              <span className="text-xs font-medium text-slate-500 uppercase">Counter</span>
              <p className="text-2xl font-extrabold text-slate-900 mt-0.5">{activeToken.counterNumber || 'Counter 2'}</p>
            </div>
          </div>

          {/* Queue Timeline Progress */}
          <div className="mt-8 pt-6 border-t border-slate-100">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">Token Lifecycle Stage</p>
            <div className="flex items-center justify-between max-w-2xl mx-auto px-4 text-xs font-medium">
              <div className="flex flex-col items-center gap-1.5 text-blue-600">
                <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs">✓</div>
                <span>Booked</span>
              </div>
              <div className={`h-0.5 flex-1 mx-2 ${activeToken.status === 'CHECKED_IN' || activeToken.status === 'IN_SERVICE' ? 'bg-blue-600' : 'bg-slate-200'}`}></div>

              <div className={`flex flex-col items-center gap-1.5 ${activeToken.status === 'CHECKED_IN' ? 'text-blue-600' : 'text-slate-400'}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs ${
                  activeToken.status === 'CHECKED_IN' ? 'bg-blue-600 text-white' : 'bg-slate-100 border border-slate-300 text-slate-400'
                }`}>
                  {activeToken.status === 'CHECKED_IN' ? '✓' : '2'}
                </div>
                <span>Checked In</span>
              </div>
              <div className="h-0.5 flex-1 bg-slate-200 mx-2"></div>

              <div className="flex flex-col items-center gap-1.5 text-amber-600">
                <div className="w-7 h-7 rounded-full bg-amber-500 text-white flex items-center justify-center font-bold text-xs ring-4 ring-amber-100">3</div>
                <span className="font-semibold text-slate-900">Waiting</span>
              </div>
              <div className="h-0.5 flex-1 bg-slate-200 mx-2"></div>

              <div className="flex flex-col items-center gap-1.5 text-slate-400">
                <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-300 text-slate-400 flex items-center justify-center font-bold text-xs">4</div>
                <span>Called</span>
              </div>
              <div className="h-0.5 flex-1 bg-slate-200 mx-2"></div>

              <div className="flex flex-col items-center gap-1.5 text-slate-400">
                <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-300 text-slate-400 flex items-center justify-center font-bold text-xs">5</div>
                <span>Completed</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* PROPER EMPTY STATE WHEN NO ACTIVE TOKEN */
        <div className="bg-white border border-slate-200 rounded-xl p-10 shadow-card mb-8 text-center">
          <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4 border border-blue-100">
            <Ticket className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-bold text-slate-900">No Active Token</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Book a digital queue token now to skip standing in line. Track your position in real-time on your phone.
          </p>

          <div className="mt-6">
            <button
              onClick={() => navigate('/book')}
              className="saas-button-primary px-8 py-3 text-sm shadow-md inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Book a Token Now</span>
            </button>
          </div>
        </div>
      )}

      {/* Realistic Statistics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-card">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Today’s Tokens</p>
          <h3 className="text-3xl font-extrabold text-slate-900 mt-1">{isTokenActive ? 3 : 2}</h3>
          <p className="text-xs text-slate-500 mt-1">Issued tokens today</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-card">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Completed</p>
          <h3 className="text-3xl font-extrabold text-emerald-600 mt-1">2</h3>
          <p className="text-xs text-slate-500 mt-1">Services finished</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-card">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Average Wait</p>
          <h3 className="text-3xl font-extrabold text-blue-600 mt-1">14 <span className="text-xs font-normal text-slate-500">min</span></h3>
          <p className="text-xs text-slate-500 mt-1">Average wait time today</p>
        </div>
      </div>

      {/* Live Queue Section */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-card">
        <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-600" /> Live Queue Snapshot
          </h3>
          <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Live Updates Enabled
          </span>
        </div>

        <div className="space-y-3">
          {queueList.map((item) => (
            <div
              key={item.tokenNumber}
              className={`p-4 rounded-lg border flex items-center justify-between transition ${
                item.isUser
                  ? 'bg-blue-50/80 border-blue-300 shadow-sm'
                  : item.status === 'NOW SERVING'
                  ? 'bg-emerald-50/80 border-emerald-200'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-center gap-4">
                <span className={`text-lg font-black tracking-tight ${item.isUser ? 'text-blue-700' : 'text-slate-900'}`}>
                  {item.tokenNumber}
                </span>
                {item.isUser && (
                  <span className="px-2.5 py-0.5 rounded text-xs font-bold bg-blue-600 text-white uppercase tracking-wider">
                    YOU
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3 text-xs">
                {item.counter && (
                  <span className="text-slate-500 font-medium">Assigned: {item.counter}</span>
                )}
                <span className={`px-2.5 py-1 rounded-full font-semibold ${
                  item.status === 'NOW SERVING'
                    ? 'bg-emerald-100 text-emerald-800'
                    : item.isUser
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-slate-100 text-slate-600'
                }`}>
                  {item.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* QR Modal */}
      {showQrModal && isTokenActive && (
        <QrModal
          token={activeToken}
          onClose={() => setShowQrModal(false)}
          onCheckIn={checkInToken}
        />
      )}

      {/* Cancel Confirmation Modal */}
      {showCancelModal && isTokenActive && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3 border border-rose-100">
              <AlertCircle className="w-6 h-6" />
            </div>

            <h3 className="text-base font-bold text-slate-900 text-center">Cancel Active Token?</h3>
            <p className="text-xs text-slate-500 text-center mt-1">
              Are you sure you want to cancel token <span className="font-extrabold text-slate-900">{activeToken.tokenNumber}</span>? You will lose your position in the queue.
            </p>

            <div className="flex items-center gap-3 mt-6">
              <button
                onClick={() => setShowCancelModal(false)}
                className="saas-button-secondary w-full py-2.5 text-xs font-bold"
              >
                Keep Token
              </button>
              <button
                onClick={handleCancelConfirm}
                className="w-full py-2.5 text-xs font-bold rounded-xl bg-rose-600 hover:bg-rose-700 text-white shadow-sm transition"
              >
                Cancel Token
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
