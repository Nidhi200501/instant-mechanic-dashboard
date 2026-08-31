'use client';

import React from 'react';
import { Mechanic } from '@/lib/api';
import { Star, CheckCircle2, Wrench, ShieldCheck, MapPin } from 'lucide-react';

interface MechanicsGridProps {
  mechanics: Mechanic[];
  isLoading: boolean;
}

export default function MechanicsGrid({ mechanics, isLoading }: MechanicsGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-44 bg-slate-900 border border-slate-800 rounded-xl p-4 animate-pulse" />
        ))}
      </div>
    );
  }

  const STATUS_PILLS: Record<string, { label: string; bg: string; text: string }> = {
    AVAILABLE: { label: 'AVAILABLE', bg: 'bg-emerald-500/10 border-emerald-500/30', text: 'text-emerald-400' },
    ON_JOB: { label: 'ON JOB', bg: 'bg-indigo-500/10 border-indigo-500/30', text: 'text-indigo-400' },
    OFFLINE: { label: 'OFFLINE', bg: 'bg-slate-800 border-slate-700', text: 'text-slate-400' },
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {mechanics.map((m) => {
        const pill = STATUS_PILLS[m.status] || STATUS_PILLS.OFFLINE;

        return (
          <div
            key={m.id}
            className="bg-slate-900 border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition-all shadow-sm flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <img
                    src={m.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${m.name}`}
                    alt={m.name}
                    className="h-11 w-11 rounded-full object-cover border-2 border-slate-800 shrink-0"
                  />
                  <div>
                    <h5 className="font-bold text-slate-100 text-sm leading-tight">{m.name}</h5>
                    <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      <span className="font-semibold text-amber-400">{m.rating}</span>
                      <span>• {m.completedJobs} jobs</span>
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${pill.bg} ${pill.text}`}
                >
                  {pill.label}
                </span>
              </div>

              {/* Phone & Location */}
              <div className="text-[11px] text-slate-400 space-y-1 mb-3 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80">
                <p className="flex items-center gap-1.5">
                  <MapPin className="h-3 w-3 text-indigo-400 shrink-0" />
                  <span>Lat: {m.latitude.toFixed(3)}, Lng: {m.longitude.toFixed(3)}</span>
                </p>
                <p className="text-[10px] text-slate-500 font-mono">📱 {m.phone}</p>
              </div>

              {/* Active Booking Info if ON JOB */}
              {m.activeBooking ? (
                <div className="bg-indigo-950/40 border border-indigo-500/30 rounded-lg p-2.5">
                  <p className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">
                    Current Assigned Job
                  </p>
                  <p className="text-xs font-semibold text-slate-200 mt-0.5">
                    {m.activeBooking.vehicleMake} {m.activeBooking.vehicleModel} ({m.activeBooking.bookingCode})
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Service: {m.activeBooking.service?.name || 'Repair'}
                  </p>
                </div>
              ) : (
                <div className="bg-slate-950/30 border border-slate-800/50 rounded-lg p-2 text-center text-[11px] text-slate-500">
                  Ready for new dispatch
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
