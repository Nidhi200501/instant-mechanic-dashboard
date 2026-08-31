'use client';

import React, { useState } from 'react';
import { Search, Bell, Play, Square, Calendar, Zap, Sparkles } from 'lucide-react';
import { toggleSimulator } from '@/lib/api';
import { toast } from 'sonner';

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isSimulatorActive: boolean;
  setIsSimulatorActive: (active: boolean) => void;
}

export default function Header({
  searchQuery,
  setSearchQuery,
  isSimulatorActive,
  setIsSimulatorActive,
}: HeaderProps) {
  const [isToggling, setIsToggling] = useState(false);

  const handleToggleSimulator = async () => {
    try {
      setIsToggling(true);
      const res = await toggleSimulator();
      setIsSimulatorActive(res.isRunning);
      if (res.isRunning) {
        toast.success('Live Simulator Activated', {
          description: 'Booking statuses will automatically shift every 10 seconds to simulate live traffic.',
        });
      } else {
        toast.info('Live Simulator Paused', {
          description: 'Live traffic simulation has been turned off.',
        });
      }
    } catch (err) {
      toast.error('Failed to toggle simulator');
    } finally {
      setIsToggling(false);
    }
  };

  return (
    <header className="h-16 glass-header px-6 flex items-center justify-between sticky top-0 z-20 transition-all duration-300">
      {/* Search Input with Glow & Focus Effect */}
      <div className="relative w-80 group">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-indigo-400 transition-colors" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search bookings, customers, vehicles... (press '/' to focus)"
          className="w-full bg-slate-950/80 border border-slate-800/90 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500/70 focus:ring-2 focus:ring-indigo-500/20 transition-all duration-200 shadow-inner"
        />
      </div>

      {/* Right Toolbar Controls */}
      <div className="flex items-center gap-3.5">
        {/* Date Range Badge */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800/80 text-slate-300 text-xs font-medium shadow-sm">
          <Calendar className="h-3.5 w-3.5 text-indigo-400" />
          <span>Last 30 Days</span>
        </div>

        {/* Premium Animated Live Simulator Switch */}
        <button
          onClick={handleToggleSimulator}
          disabled={isToggling}
          className={`shimmer-button flex items-center gap-2.5 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 shadow-lg ${
            isSimulatorActive
              ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-emerald-500/25 ring-2 ring-emerald-400/50 hover:scale-105 active:scale-95'
              : 'bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 text-white shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:scale-105 active:scale-95'
          }`}
        >
          {isSimulatorActive ? (
            <>
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white"></span>
              </span>
              <Square className="h-3.5 w-3.5 fill-white text-white" />
              <span className="tracking-wide">SIMULATOR ACTIVE</span>
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5 text-amber-300 animate-pulse" />
              <Play className="h-3.5 w-3.5 fill-white text-white" />
              <span className="tracking-wide">START LIVE SIMULATION</span>
            </>
          )}
        </button>

        {/* Notification Bell */}
        <button className="relative p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 transition-all duration-200 active:scale-95 border border-slate-800/60">
          <Bell className="h-4 w-4" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-indigo-500 animate-ping" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-indigo-500" />
        </button>

        {/* Admin Profile */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-slate-800/80">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 p-0.5 shadow-md shadow-indigo-500/20">
            <div className="h-full w-full bg-slate-950 rounded-[10px] flex items-center justify-center text-indigo-300 font-extrabold text-xs">
              OP
            </div>
          </div>
          <div className="hidden md:block">
            <p className="text-xs font-bold text-slate-200 leading-tight">Ops Dispatcher</p>
            <p className="text-[10px] font-medium text-emerald-400 flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Headquarters
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
