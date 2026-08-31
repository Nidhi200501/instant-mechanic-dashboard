'use client';

import React, { useState } from 'react';
import { Mechanic } from '@/lib/api';
import { Radio, MapPin, Navigation, Star, Phone, ShieldCheck, Sparkles, Crosshair, Wrench } from 'lucide-react';

interface MechanicsMapProps {
  mechanics: Mechanic[];
  isLoading: boolean;
}

export default function MechanicsMap({ mechanics, isLoading }: MechanicsMapProps) {
  const [selectedMechanic, setSelectedMechanic] = useState<Mechanic | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  const filteredMechanics = mechanics.filter((m) => {
    if (filterStatus === 'ALL') return true;
    return m.status === filterStatus;
  });

  // Calculate relative map coordinates (%) from Lat/Lng
  // Center Lat ~ 40.7128, Lng ~ -74.0060
  const getMapPosition = (lat: number, lng: number) => {
    const minLat = 40.62;
    const maxLat = 40.80;
    const minLng = -74.10;
    const maxLng = -73.91;

    const x = Math.min(92, Math.max(8, ((lng - minLng) / (maxLng - minLng)) * 100));
    const y = Math.min(92, Math.max(8, (1 - (lat - minLat) / (maxLat - minLat)) * 100));

    return { x, y };
  };

  return (
    <div className="space-y-4">
      {/* Map Control Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl glass-card border border-slate-800/90 hud-box">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
            <Radio className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-100 tracking-tight">
              Live Fleet GPS Telemetry Radar Map
            </h3>
            <p className="text-xs text-slate-400 font-mono">
              REAL-TIME SATELLITE VECTOR MESH (METRO SECTOR 7)
            </p>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 bg-slate-950/90 p-1.5 rounded-xl border border-slate-800 shadow-inner">
          {['ALL', 'AVAILABLE', 'ON_JOB'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`btn-scroll-effect px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                filterStatus === st
                  ? 'bg-gradient-to-r from-cyan-600 via-purple-600 to-pink-600 text-white shadow-md border border-cyan-400/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {st === 'ALL' ? 'ALL UNITS' : st.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Main Radar Map View Container */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Radar Map Canvas */}
        <div className="lg:col-span-2 relative h-[520px] rounded-3xl glass-card border border-cyan-500/30 overflow-hidden hud-box shadow-2xl bg-slate-950/90">
          
          {/* Ambient Map Grid Pattern & Radar Rings */}
          <div 
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(circle, rgba(56,189,248,0.4) 1px, transparent 1px), linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)',
              backgroundSize: '40px 40px, 40px 40px, 40px 40px'
            }}
          />

          {/* Concentric Radar Target Rings */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-30">
            <div className="h-[440px] w-[440px] rounded-full border border-cyan-500/40 animate-radar-pulse" />
            <div className="absolute h-[300px] w-[300px] rounded-full border border-cyan-500/30" />
            <div className="absolute h-[160px] w-[160px] rounded-full border border-cyan-500/20" />
            <div className="absolute h-0.5 w-full bg-cyan-500/20" />
            <div className="absolute w-0.5 h-full bg-cyan-500/20" />
          </div>

          {/* Rotating Radar Line Sweep Effect */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40">
            <div className="h-[440px] w-[440px] rounded-full origin-center animate-radar-sweep bg-gradient-to-tr from-cyan-500/20 via-transparent to-transparent" />
          </div>

          {/* Radar Header Overlay */}
          <div className="absolute top-4 left-4 z-10 px-3 py-1.5 rounded-xl bg-slate-950/90 border border-cyan-500/40 text-[10px] font-mono text-cyan-300 backdrop-blur-md flex items-center gap-2 shadow-lg">
            <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
            <span className="font-bold">METRO RADAR GRID ACTIVE</span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">UNITS DETECTED: {filteredMechanics.length}</span>
          </div>

          {/* Interactive Mechanic Node Markers */}
          {isLoading ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <Navigation className="h-8 w-8 text-cyan-400 animate-spin" />
            </div>
          ) : (
            filteredMechanics.map((m) => {
              const { x, y } = getMapPosition(m.latitude, m.longitude);
              const isSelected = selectedMechanic?.id === m.id;
              const isAvailable = m.status === 'AVAILABLE';

              return (
                <button
                  key={m.id}
                  onClick={() => setSelectedMechanic(m)}
                  className={`absolute transform -translate-x-1/2 -translate-y-1/2 group transition-all duration-300 z-20 ${
                    isSelected ? 'scale-125 z-30' : 'hover:scale-110'
                  }`}
                  style={{ left: `${x}%`, top: `${y}%` }}
                >
                  {/* Ping Beacon Aura */}
                  <span
                    className={`absolute -inset-2 rounded-full opacity-75 ${
                      isAvailable ? 'bg-emerald-500/40 animate-ping' : 'bg-indigo-500/40 animate-pulse'
                    }`}
                  />

                  {/* Marker Node Pill */}
                  <div className={`relative flex items-center gap-1.5 px-2.5 py-1 rounded-full border shadow-xl backdrop-blur-md transition-all ${
                    isSelected
                      ? 'bg-cyan-500 text-slate-950 border-white font-extrabold shadow-cyan-500/50'
                      : isAvailable
                      ? 'bg-slate-950/90 text-emerald-300 border-emerald-500/60 hover:border-emerald-400'
                      : 'bg-slate-950/90 text-indigo-300 border-indigo-500/60 hover:border-indigo-400'
                  }`}>
                    <Crosshair className="h-3 w-3 shrink-0" />
                    <span className="text-[10px] font-mono font-bold whitespace-nowrap">{m.name.split(' ')[0]}</span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Selected Mechanic Inspector Sidebar */}
        <div className="rounded-3xl glass-card border border-slate-800/90 p-5 hud-box flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800/90 pb-3 mb-4">
              <h4 className="font-extrabold text-slate-100 text-sm flex items-center gap-2 font-mono">
                <Sparkles className="h-4 w-4 text-cyan-400" />
                GPS TELEMETRY INSPECTOR
              </h4>
              <span className="text-[9px] font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 px-2 py-0.5 rounded-full font-bold">
                REALTIME
              </span>
            </div>

            {selectedMechanic ? (
              <div className="space-y-4 animate-fade-up">
                {/* Mechanic Profile */}
                <div className="flex items-center gap-3">
                  <img
                    src={selectedMechanic.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedMechanic.name}`}
                    alt={selectedMechanic.name}
                    className="h-14 w-14 rounded-2xl object-cover border-2 border-cyan-500/50 shadow-lg"
                  />
                  <div>
                    <h4 className="font-extrabold text-slate-100 text-base">{selectedMechanic.name}</h4>
                    <p className="text-xs text-amber-400 font-mono font-bold flex items-center gap-1 mt-0.5">
                      <Star className="h-3.5 w-3.5 fill-amber-400" /> ★ {selectedMechanic.rating} Rating ({selectedMechanic.completedJobs} jobs)
                    </p>
                    <span className={`inline-block text-[9px] font-mono font-extrabold px-2 py-0.5 rounded-full mt-1 border ${
                      selectedMechanic.status === 'AVAILABLE' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                    }`}>
                      STATUS: {selectedMechanic.status}
                    </span>
                  </div>
                </div>

                {/* Telemetry Coordinates Box */}
                <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-slate-800/90 text-xs font-mono text-slate-300 space-y-2">
                  <div className="flex items-center justify-between text-slate-400">
                    <span>GPS Latitude:</span>
                    <span className="text-cyan-300 font-bold">{selectedMechanic.latitude.toFixed(5)}° N</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>GPS Longitude:</span>
                    <span className="text-cyan-300 font-bold">{selectedMechanic.longitude.toFixed(5)}° W</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Direct Phone:</span>
                    <span className="text-emerald-400 font-bold">{selectedMechanic.phone}</span>
                  </div>
                </div>

                {/* Active Job Assignment */}
                {selectedMechanic.activeBooking ? (
                  <div className="p-3.5 rounded-2xl bg-gradient-to-r from-indigo-950/80 to-purple-950/80 border border-indigo-500/40 space-y-1.5 shadow-lg">
                    <p className="text-[10px] font-mono font-extrabold text-indigo-300 tracking-wider uppercase flex items-center gap-1">
                      <Wrench className="h-3 w-3 text-indigo-400" /> CURRENT ASSIGNED JOB
                    </p>
                    <p className="text-xs font-bold text-slate-100">
                      {selectedMechanic.activeBooking.vehicleMake} {selectedMechanic.activeBooking.vehicleModel}
                    </p>
                    <p className="text-[10px] text-slate-400 font-mono">
                      Code: {selectedMechanic.activeBooking.bookingCode} | ${selectedMechanic.activeBooking.amount.toFixed(2)}
                    </p>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 text-center text-xs text-slate-400 font-medium">
                    Unit ready for immediate dispatch assignment.
                  </div>
                )}
              </div>
            ) : (
              <div className="py-16 text-center text-slate-500 font-mono text-xs space-y-2">
                <Navigation className="h-8 w-8 text-slate-700 mx-auto animate-bounce" />
                <p>Click any mechanic marker on the live radar map to inspect GPS telemetry.</p>
              </div>
            )}
          </div>

          <div className="text-[10px] font-mono text-slate-500 border-t border-slate-800/80 pt-3 flex items-center justify-between">
            <span>SOCKET ENCRYPTED</span>
            <span className="text-emerald-400 font-bold flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> 100% ONLINE
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
