import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Phone, IdCard, Building2, Shield, LogOut, CheckCircle2, AlertCircle, Save } from 'lucide-react';

export default function ProfilePage() {
  const { user, role, updateProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [studentId, setStudentId] = useState(user?.studentId || 'OCT-2026-042');
  const [branchPreference, setBranchPreference] = useState(user?.branchPreference || 'Oriental College of Technology');
  
  const [message, setMessage] = useState({ text: '', type: '' });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });
    setSaving(true);

    try {
      await updateProfile({
        name,
        phone,
        studentId,
        branchPreference
      });
      setMessage({ text: 'Profile details updated successfully!', type: 'success' });
    } catch (err) {
      setMessage({ text: err.message || 'Failed to update profile.', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleLabel = role === 'ADMIN' ? 'System Administrator' : role === 'STAFF' ? 'Staff Operator' : 'Student / Customer';

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 pb-24">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-card">
        {/* Header */}
        <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
          <div className="w-14 h-14 rounded-full bg-blue-100 text-blue-600 font-black text-xl flex items-center justify-center border-2 border-blue-200 shadow-sm shrink-0">
            {user?.name ? user.name.slice(0, 2).toUpperCase() : 'AG'}
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">{user?.name || 'Ankita Gupta'}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                role === 'ADMIN'
                  ? 'bg-cyan-50 text-cyan-700 border-cyan-200'
                  : role === 'STAFF'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-blue-50 text-blue-700 border-blue-200'
              }`}>
                {roleLabel}
              </span>
              <span className="text-xs text-slate-400 font-medium">{user?.email}</span>
            </div>
          </div>
        </div>

        {/* Message Banner */}
        {message.text && (
          <div className={`my-4 p-3 rounded-lg text-xs font-semibold flex items-center gap-2 ${
            message.type === 'error' ? 'bg-rose-50 border border-rose-200 text-rose-800' : 'bg-emerald-50 border border-emerald-200 text-emerald-800'
          }`}>
            {message.type === 'error' ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />}
            <span>{message.text}</span>
          </div>
        )}

        {/* Profile Form */}
        <form onSubmit={handleSave} className="mt-6 space-y-4 text-xs">
          <div>
            <label className="block text-slate-700 font-semibold mb-1 flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-slate-400" /> Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-medium focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 font-semibold mb-1 flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-slate-400" /> Email Address (Read-Only)
              </label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 font-medium cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-slate-400" /> Mobile Number
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-medium focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 font-semibold mb-1 flex items-center gap-1">
                <IdCard className="w-3.5 h-3.5 text-slate-400" /> {role === 'STAFF' ? 'Employee ID' : role === 'ADMIN' ? 'Admin ID' : 'Student / Roll ID'}
              </label>
              <input
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-medium focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1 flex items-center gap-1">
                <Shield className="w-3.5 h-3.5 text-slate-400" /> Role (Managed by System)
              </label>
              <input
                type="text"
                disabled
                value={roleLabel}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 font-medium cursor-not-allowed"
              />
            </div>
          </div>

          {role === 'STAFF' && (
            <div>
              <label className="block text-slate-700 font-semibold mb-1 flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-slate-400" /> Assigned Counter Station
              </label>
              <input
                type="text"
                disabled
                value={user?.assignedCounter || 'Counter 2'}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 font-medium cursor-not-allowed font-bold"
              />
            </div>
          )}

          <div className="pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <button
              type="submit"
              disabled={saving}
              className="saas-button-primary px-6 py-2.5 text-xs shadow-md flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving Changes...' : 'Save Profile Changes'}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="px-5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs border border-rose-200 transition flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
