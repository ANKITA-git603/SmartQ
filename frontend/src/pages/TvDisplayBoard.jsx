import React, { useState, useEffect } from 'react';
import { useQueueSocket } from '../context/SocketContext';
import { Tv, Volume2, Clock, Megaphone, ArrowRight } from 'lucide-react';
import AudioAnnouncer from '../components/AudioAnnouncer';

export default function TvDisplayBoard() {
  const { tvAnnouncement, lastQueueEvent } = useQueueSocket();
  const [liveQueue, setLiveQueue] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [audioEnabled, setAudioEnabled] = useState(true);

  useEffect(() => {
    fetchLiveQueue();
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchLiveQueue();
  }, [tvAnnouncement, lastQueueEvent]);

  const fetchLiveQueue = async () => {
    try {
      const res = await fetch('/api/queue/live');
      const data = await res.json();
      if (data.success) {
        setLiveQueue(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const currentAnnouncement = tvAnnouncement || {
    tokenNumber: liveQueue?.nowServing?.[0]?.tokenNumber || 'A-015',
    counterNumber: liveQueue?.nowServing?.[0]?.counterNumber || 'Counter 1',
    serviceName: liveQueue?.nowServing?.[0]?.serviceName || 'Bonafide Certificate'
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 sm:p-10 font-sans flex flex-col justify-between select-none">
      <AudioAnnouncer enabled={audioEnabled} />

      {/* Header Signage Banner */}
      <div className="flex items-center justify-between border-b-2 border-indigo-500/30 pb-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center shadow-xl">
            <Tv className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              Smart<span className="text-indigo-400">Q</span> Live Digital Signage Board
            </h1>
            <p className="text-slate-400 text-sm font-medium">Main Administration Building & Waiting Hall</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <button
            onClick={() => setAudioEnabled(!audioEnabled)}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border transition ${
              audioEnabled ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            <Volume2 className="w-4 h-4" /> {audioEnabled ? 'Voice Chime ON' : 'Voice Chime OFF'}
          </button>

          <div className="text-right font-mono bg-slate-900 px-5 py-2.5 rounded-2xl border border-slate-800 shadow-inner">
            <p className="text-2xl font-black text-indigo-400">{currentTime.toLocaleTimeString()}</p>
            <p className="text-[10px] text-slate-400 font-sans">{currentTime.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</p>
          </div>
        </div>
      </div>

      {/* Main Feature: Big Now Calling Banner */}
      <div className="my-8 bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 border-4 border-indigo-500 rounded-3xl p-8 sm:p-12 shadow-2xl glow-indigo text-center relative overflow-hidden">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-extrabold tracking-widest uppercase mb-4 animate-pulse">
          <Megaphone className="w-4 h-4" /> Now Serving / Currently Called
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-16 my-4">
          <div>
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Token Number</p>
            <h2 className="text-7xl sm:text-9xl font-black text-white tracking-tight text-gradient leading-none">{currentAnnouncement.tokenNumber}</h2>
          </div>

          <ArrowRight className="w-12 h-12 text-indigo-400 hidden sm:block animate-pulse" />

          <div>
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Please Proceed To</p>
            <h2 className="text-6xl sm:text-8xl font-black text-emerald-400 tracking-tight leading-none mt-1">{currentAnnouncement.counterNumber}</h2>
          </div>
        </div>

        <p className="text-lg font-bold text-indigo-200 mt-4">{currentAnnouncement.serviceName}</p>
      </div>

      {/* Grid: Counter Matrix & Upcoming Queue */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Active Counters Status Table */}
        <div className="bg-slate-900/80 p-6 rounded-3xl border border-slate-800 shadow-xl">
          <h3 className="text-lg font-bold text-white mb-4 pb-2 border-b border-slate-800 flex items-center justify-between">
            <span>Counter Display Matrix</span>
            <span className="text-xs text-slate-400 font-normal">Real-Time Status</span>
          </h3>

          <div className="space-y-3">
            {liveQueue?.counters?.map(c => (
              <div key={c._id} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <h4 className="font-extrabold text-white text-base">{c.counterNumber}</h4>
                  <p className="text-xs text-slate-400">{c.staffName}</p>
                </div>

                <div className="text-right">
                  <span className="text-2xl font-black text-amber-400">{c.currentToken || '—'}</span>
                  <p className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wider">{c.status}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Tokens Waiting Queue Ticker */}
        <div className="bg-slate-900/80 p-6 rounded-3xl border border-slate-800 shadow-xl">
          <h3 className="text-lg font-bold text-white mb-4 pb-2 border-b border-slate-800 flex items-center justify-between">
            <span>Next In Line (Upcoming)</span>
            <span className="text-xs text-indigo-400 font-bold">{liveQueue?.waitingQueue?.length ?? 0} Waiting</span>
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {liveQueue?.waitingQueue?.slice(0, 9).map((t, idx) => (
              <div key={t._id} className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-center">
                <span className="text-[10px] text-slate-500 font-bold block">#{idx + 1} NEXT</span>
                <span className="text-xl font-extrabold text-white">{t.tokenNumber}</span>
                <span className="text-[10px] text-indigo-300 block truncate">{t.serviceName}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer Signage Ticker */}
      <div className="mt-8 pt-4 border-t border-slate-800/80 text-center text-xs text-slate-400 flex justify-between items-center">
        <span>SmartQ Digital Waiting Room Engine</span>
        <span>Please have your QR Pass or Token ID ready when your token number is announced</span>
      </div>
    </div>
  );
}
