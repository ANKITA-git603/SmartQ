import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, ArrowLeft, Lock } from 'lucide-react';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Normalize user role ('USER' == 'CUSTOMER')
  const userRole = (user.role || 'CUSTOMER').toUpperCase() === 'USER' ? 'CUSTOMER' : (user.role || 'CUSTOMER').toUpperCase();
  const normalizedAllowedRoles = (allowedRoles || []).map(r => (r.toUpperCase() === 'USER' ? 'CUSTOMER' : r.toUpperCase()));

  if (normalizedAllowedRoles.length > 0 && !normalizedAllowedRoles.includes(userRole)) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center animate-fade-in">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-card">
          <div className="w-14 h-14 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4 border border-rose-100">
            <ShieldAlert className="w-7 h-7" />
          </div>

          <h2 className="text-xl font-bold text-slate-900">Access Denied</h2>
          <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto leading-relaxed">
            Your account ({userRole}) does not have permission to view this page ({location.pathname}).
          </p>

          <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col gap-2">
            {userRole === 'CUSTOMER' && (
              <Link to="/customer" className="saas-button-primary w-full py-2.5 text-xs font-bold shadow-md">
                Go to Customer Dashboard
              </Link>
            )}
            {userRole === 'STAFF' && (
              <Link to="/staff" className="saas-button-primary w-full py-2.5 text-xs font-bold shadow-md">
                Go to Staff Portal
              </Link>
            )}
            {userRole === 'ADMIN' && (
              <Link to="/admin" className="saas-button-primary w-full py-2.5 text-xs font-bold shadow-md">
                Go to Admin Dashboard
              </Link>
            )}
            <Link to="/" className="text-xs text-slate-500 hover:text-slate-900 py-1 font-medium">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
