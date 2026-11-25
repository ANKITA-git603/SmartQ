import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Ticket, Clock, History, User } from 'lucide-react';

export default function MobileBottomNav() {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-3 py-2 z-40 flex items-center justify-around shadow-lg">
      <Link
        to="/customer"
        className={`flex flex-col items-center gap-1 text-[11px] font-medium transition ${
          isActive('/customer') ? 'text-blue-600 font-semibold' : 'text-slate-500'
        }`}
      >
        <Home className="w-5 h-5" />
        <span>Home</span>
      </Link>

      <Link
        to="/book"
        className={`flex flex-col items-center gap-1 text-[11px] font-medium transition ${
          isActive('/book') ? 'text-blue-600 font-semibold' : 'text-slate-500'
        }`}
      >
        <Ticket className="w-5 h-5" />
        <span>Book</span>
      </Link>

      <Link
        to="/queue"
        className={`flex flex-col items-center gap-1 text-[11px] font-medium transition ${
          isActive('/queue') ? 'text-blue-600 font-semibold' : 'text-slate-500'
        }`}
      >
        <Clock className="w-5 h-5" />
        <span>Queue</span>
      </Link>

      <Link
        to="/checkin"
        className={`flex flex-col items-center gap-1 text-[11px] font-medium transition ${
          isActive('/checkin') ? 'text-blue-600 font-semibold' : 'text-slate-500'
        }`}
      >
        <Ticket className="w-5 h-5" />
        <span>Check In</span>
      </Link>

      <Link
        to="/history"
        className={`flex flex-col items-center gap-1 text-[11px] font-medium transition ${
          isActive('/history') ? 'text-blue-600 font-semibold' : 'text-slate-500'
        }`}
      >
        <History className="w-5 h-5" />
        <span>History</span>
      </Link>

      <Link
        to="/login"
        className={`flex flex-col items-center gap-1 text-[11px] font-medium transition ${
          isActive('/login') ? 'text-blue-600 font-semibold' : 'text-slate-500'
        }`}
      >
        <User className="w-5 h-5" />
        <span>Profile</span>
      </Link>
    </div>
  );
}
