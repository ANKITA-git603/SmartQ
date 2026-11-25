import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { UserCheck, ShieldCheck, Monitor, Sparkles, Layers } from 'lucide-react';

export default function RoleSelector() {
  const { user, switchDemoRole } = useAuth();
  const navigate = useNavigate();

  const handleSwitch = (role, path) => {
    switchDemoRole(role);
    navigate(path);
  };

  return (
    <div className="bg-slate-900 text-white px-4 py-1.5 text-xs flex flex-wrap items-center justify-between gap-2 z-40">
      <div className="flex items-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-blue-400" />
        <span className="font-medium text-slate-200">Role Preview:</span>
        <span className="text-slate-400">Current Mode: <strong className="text-blue-300">{user?.role || 'USER'}</strong></span>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          onClick={() => handleSwitch('USER', '/customer')}
          className={`px-2.5 py-1 rounded text-xs font-medium transition ${
            user?.role === 'USER' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          User View
        </button>

        <button
          onClick={() => handleSwitch('STAFF', '/staff')}
          className={`px-2.5 py-1 rounded text-xs font-medium transition ${
            user?.role === 'STAFF' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          Staff Dashboard
        </button>

        <button
          onClick={() => handleSwitch('ADMIN', '/admin')}
          className={`px-2.5 py-1 rounded text-xs font-medium transition ${
            user?.role === 'ADMIN' ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          Admin Portal
        </button>

        <button
          onClick={() => navigate('/tv-display')}
          className="px-2.5 py-1 rounded text-xs font-medium bg-amber-600 hover:bg-amber-500 text-white"
        >
          TV Signage
        </button>
      </div>
    </div>
  );
}
