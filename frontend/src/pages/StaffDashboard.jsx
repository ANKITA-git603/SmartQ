import React, { useState } from 'react';
import { Play, CheckCircle2, SkipForward, RotateCcw, PhoneCall, Clock, Users, ShieldCheck } from 'lucide-react';

export default function StaffDashboard() {
  const [currentToken, setCurrentToken] = useState({
    tokenNumber: 'A-017',
    serviceName: 'Bonafide Certificate',
    status: 'IN SERVICE',
    timer: '03:42'
  });

  const [tableData, setTableData] = useState([
    { tokenNumber: 'A-015', customer: 'Rahul', status: 'Completed', waitTime: '14 min' },
    { tokenNumber: 'A-016', customer: 'Priya', status: 'Completed', waitTime: '11 min' },
    { tokenNumber: 'A-017', customer: 'Aman', status: 'In Service', waitTime: '8 min' },
    { tokenNumber: 'A-018', customer: 'Ankita', status: 'Waiting', waitTime: '12 min' },
    { tokenNumber: 'A-019', customer: 'Neha', status: 'Waiting', waitTime: '16 min' },
  ]);

  const handleCallNext = () => {
    setCurrentToken({
      tokenNumber: 'A-018',
      serviceName: 'Bonafide Certificate',
      status: 'CALLED',
      timer: '00:00'
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20">
      {/* Station Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Counter 02</h1>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              Active
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Staff Queue Operations Console</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Large Card: Current Token */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-card text-center relative">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">CURRENT TOKEN</span>

          <h2 className="text-6xl font-black text-blue-600 tracking-tight">{currentToken.tokenNumber}</h2>
          <p className="text-base font-bold text-slate-900 mt-1">{currentToken.serviceName}</p>

          <div className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 font-bold text-xs border border-emerald-200 mt-2">
            {currentToken.status}
          </div>

          <div className="mt-4 text-2xl font-mono font-bold text-slate-700 flex items-center justify-center gap-2">
            <Clock className="w-5 h-5 text-blue-600" />
            <span>{currentToken.timer}</span>
          </div>

          {/* Primary Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-6 pt-6 border-t border-slate-100">
            <button
              onClick={() => setCurrentToken({ ...currentToken, status: 'COMPLETED' })}
              className="saas-button-primary bg-emerald-600 hover:bg-emerald-700 text-xs px-5 py-2.5 flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" /> Complete Service
            </button>

            <button
              onClick={() => setCurrentToken({ ...currentToken, status: 'SKIPPED' })}
              className="saas-button-secondary text-xs px-5 py-2.5 flex items-center gap-1.5"
            >
              <SkipForward className="w-4 h-4 text-amber-600" /> Skip
            </button>

            <button
              onClick={() => setCurrentToken({ ...currentToken, status: 'CALLED' })}
              className="saas-button-secondary text-xs px-5 py-2.5 flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4 text-blue-600" /> Recall
            </button>
          </div>
        </div>

        {/* Next Customer Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-card flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">NEXT TOKEN</span>
            <h3 className="text-4xl font-extrabold text-slate-900">A-018</h3>
            <p className="text-xs text-slate-500 mt-1">Customer: Ankita Gupta</p>
            <p className="text-xs text-slate-500 mt-3 font-medium flex items-center gap-1">
              <Users className="w-4 h-4 text-blue-600" /> People waiting: <strong>8</strong>
            </p>
          </div>

          <button
            onClick={handleCallNext}
            className="saas-button-primary w-full py-3 text-xs mt-6 flex items-center justify-center gap-2 shadow-sm"
          >
            <PhoneCall className="w-4 h-4" />
            <span>Call Next</span>
          </button>
        </div>
      </div>

      {/* Clean Queue Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-sm">Today's Queue List</h3>
          <span className="text-xs text-slate-500 font-medium">5 Records</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-3">Token</th>
                <th className="px-6 py-3">Customer</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Wait Time</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tableData.map((row) => (
                <tr key={row.tokenNumber} className="hover:bg-slate-50 transition">
                  <td className="px-6 py-3.5 font-bold text-slate-900">{row.tokenNumber}</td>
                  <td className="px-6 py-3.5 font-medium text-slate-700">{row.customer}</td>
                  <td className="px-6 py-3.5">
                    <span className={`px-2.5 py-0.5 rounded-full font-semibold ${
                      row.status === 'Completed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : row.status === 'In Service'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {row.status}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-slate-500 font-medium">{row.waitTime}</td>
                  <td className="px-6 py-3.5 text-right">
                    {row.status === 'Waiting' ? (
                      <button
                        onClick={handleCallNext}
                        className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold text-xs transition"
                      >
                        Call
                      </button>
                    ) : (
                      <button className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded font-semibold text-xs transition">
                        View
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
