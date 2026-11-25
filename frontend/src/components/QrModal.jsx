import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X, CheckCircle2, ShieldCheck } from 'lucide-react';
import { createQrPayload } from '../services/tokenService';

export default function QrModal({ token, onClose, onCheckIn }) {
  if (!token) return null;

  const qrPayloadString = token.qrCode || createQrPayload(token._id, token.tokenNumber);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-sm w-full shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 mb-3">
            <ShieldCheck className="w-3.5 h-3.5" /> Digital Queue Check-In Pass
          </div>

          <h2 className="text-3xl font-extrabold text-white">{token.tokenNumber}</h2>
          <p className="text-xs text-slate-400 mt-1">{token.serviceName}</p>

          {/* High-Contrast Scannable QR Container with Quiet Zone */}
          <div className="bg-white p-5 rounded-2xl inline-block my-6 shadow-inner border-4 border-indigo-500/30">
            <QRCodeSVG
              value={qrPayloadString}
              size={180}
              includeMargin={true}
              level="H"
            />
          </div>

          <p className="text-xs text-slate-400 mb-6">
            Present or scan this high-contrast QR pass at the service counter camera station to check in.
          </p>

          {token.status === 'BOOKED' || token.status === 'WAITING' ? (
            <button
              onClick={() => {
                if (onCheckIn) onCheckIn(token._id);
                onClose();
              }}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-sm shadow-lg flex items-center justify-center gap-2 transition"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Instant Self Check-In</span>
            </button>
          ) : (
            <div className="py-2.5 px-4 rounded-xl bg-slate-800 text-emerald-400 text-xs font-semibold flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>Token Status: {token.status}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
