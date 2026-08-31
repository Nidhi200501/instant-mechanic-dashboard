'use client';

import React from 'react';
import { Mechanic } from '@/lib/api';
import { Star, MapPin, Wrench, ShieldCheck, Sparkles } from 'lucide-react';

interface MechanicsGridProps {
  mechanics: Mechanic[];
  isLoading: boolean;
}

export default function MechanicsGrid({ mechanics, isLoading }: MechanicsGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-48 glass-card rounded-2xl p-5 animate-pulse" />
        ))}
      </div>
    );
  }

  const STATUS_PILLS: Record<string, { label: string; bg: string; text: string; shadow: string }> = {
    AVAILABLE: { label: 'AVAILABLE', bg: 'bg-emerald-500/10 border-emerald-500/40', text: 'text-emerald-400', shadow: 'shadow-emerald-500/20' },
    ON_JOB: { label: 'ON DISPATCH', bg: 'bg-indigo-500/10 border-indigo-500/40', text: 'text-indigo-400', shadow: 'shadow-indigo-500/20' },
    OFFLINE: { label: 'OFFLINE', bg: 'bg-slate-800/80 border-slate-700/80', text: 'text-slate-400', shadow: 'shadow-none' },
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {mechanics.map((m) => {
        const pill = STATUS_PILLS[m.status] || STATUS_PILLS.OFFLINE;

        return (
          <div
            key={m.id}
            className="glass-card glass-card-hover rounded-2xl p-5 relative overflow-hidden border border-slate-800/80 flex flex-col justify-between group"
          >
            <div>
              {/* Header Info */}
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <img
                      src={m.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${m.name}`}
                      alt={m.name}
                      className="h-12 w-12 rounded-xl object-cover border-2 border-slate-700/80 shadow-md group-hover:scale-105 transition-transform"
                    />
                    <span
                      className={`absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-slate-950 ${
                        m.status === 'AVAILABLE' ? 'bg-emerald-400' : m.status === 'ON_JOB' ? 'bg-indigo-400' : 'bg-slate-500'
                      }`}
                    />
                  </div>
                  <div>
                    <h5 className="font-extrabold text-slate-100 text-sm leading-tight group-hover:text-indigo-300 transition-colors">{m.name}</h5>
                    <p className="text-[11px] text-slate-400 font-semibold flex items-center gap-1.5 mt-0.5">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      <span className="text-amber-400 font-bold">{m.rating}</span>
                      <span>• {m.completedJobs} jobs done</span>
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center px-2.5 py-1 rounded-full text-[9px] font-black tracking-wider border ${pill.bg} ${pill.text} ${pill.shadow} shadow-md`}
                >
                  {pill.label}
                </span>
              </div>

              {/* Coordinates Badge */}
              <div className="text-[11px] text-slate-400 space-y-1 mb-3.5 bg-slate-950/70 p-3 rounded-xl border border-slate-800/80 shadow-inner">
                <p className="flex items-center gap-1.5 font-medium">
                  <MapPin className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                  <span>Lat: {m.latitude.toFixed(3)}, Lng: {m.longitude.toFixed(3)}</span>
                </p>
                <p className="text-[10px] text-slate-400 font-mono">📱 {m.phone}</p>
              </div>

              {/* Active Booking Badge if ON JOB */}
              {m.activeBooking ? (
                <div className="bg-gradient-to-r from-indigo-950/70 to-purple-950/70 border border-indigo-500/40 rounded-xl p-3 shadow-lg mb-3">
                  <p className="text-[9px] uppercase font-black text-indigo-300 tracking-wider flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-indigo-400" /> Active Assigned Job
                  </p>
                  <p className="text-xs font-bold text-slate-100 mt-1">
                    {m.activeBooking.vehicleMake} {m.activeBooking.vehicleModel} ({m.activeBooking.bookingCode})
                  </p>
                  <p className="text-[10px] text-indigo-200/80 mt-0.5 font-medium">
                    Service: {m.activeBooking.service?.name || 'Emergency Repair'}
                  </p>
                </div>
              ) : (
                <div className="bg-slate-950/40 border border-slate-800/60 rounded-xl p-2.5 text-center text-[11px] text-slate-400 font-medium mb-3">
                  Available for immediate dispatch
                </div>
              )}

              {/* Action Direct Dispatch CTA with Scroll-Effect */}
              <button className="btn-scroll-effect w-full py-2 px-3 rounded-xl bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-cyan-500/50 text-cyan-300 text-xs font-mono font-bold flex items-center justify-center gap-2 transition-all">
                <Wrench className="h-3.5 w-3.5 text-cyan-400" />
                <span>DIRECT DISPATCH TELEMETRY</span>
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
