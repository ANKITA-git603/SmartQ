import React from 'react';
import { useToken } from '../context/TokenContext';
import { Bell, Check, CheckCheck, Clock, Info, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function NotificationsPage() {
  const { notifications, markNotificationAsRead, markAllNotificationsAsRead } = useToken();

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Bell className="w-7 h-7 text-blue-600" /> Notifications
          </h1>
          <p className="text-sm text-slate-500 mt-1 font-normal">
            Stay updated with real-time queue callouts, status updates, and alerts.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllNotificationsAsRead}
            className="saas-button-secondary text-xs flex items-center gap-1.5"
          >
            <CheckCheck className="w-4 h-4 text-blue-600" />
            <span>Mark All as Read</span>
          </button>
        )}
      </div>

      {/* List Container */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-card p-6">
        {notifications.length > 0 ? (
          <div className="space-y-3">
            {notifications.map((item) => (
              <div
                key={item.id}
                onClick={() => markNotificationAsRead(item.id)}
                className={`p-4 rounded-xl border transition cursor-pointer flex items-start justify-between gap-4 ${
                  !item.read
                    ? 'bg-blue-50/50 border-blue-200 ring-1 ring-blue-500/10'
                    : 'bg-white border-slate-100'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center mt-0.5 ${
                    !item.read ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'
                  }`}>
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-slate-900 text-sm">{item.title}</h4>
                      {!item.read && (
                        <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-1 font-medium">{item.message}</p>
                    <span className="text-[11px] text-slate-400 mt-2 block font-normal">
                      {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>

                {!item.read && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      markNotificationAsRead(item.id);
                    }}
                    className="text-xs text-blue-600 hover:text-blue-800 font-semibold p-1 shrink-0"
                  >
                    Mark read
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 text-center">
            <Bell className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <h4 className="text-sm font-bold text-slate-900">No notifications yet</h4>
            <p className="text-xs text-slate-500 mt-1">Updates regarding your tokens will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
}
