'use client';

import React, { useState } from 'react';
import { Search, Bell, Play, Square, Calendar, UserCheck } from 'lucide-react';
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
          description: 'Booking statuses will automatically shift every 10 seconds to simulate real ops activity.',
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
    <header className="h-16 border-b border-slate-800 bg-slate-900/80 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-20">
      {/* Search Input */}
      <div className="relative w-80">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search bookings, customers, vehicles..."
          className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-4 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
        />
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Date Range Badge */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 text-xs font-medium">
          <Calendar className="h-3.5 w-3.5 text-slate-400" />
          <span>Last 30 Days</span>
        </div>

        {/* Live Simulator Toggle Switch */}
        <button
          onClick={handleToggleSimulator}
          disabled={isToggling}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-200 shadow-sm ${
            isSimulatorActive
              ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300 hover:bg-emerald-900/80 shadow-emerald-500/20 ring-1 ring-emerald-500/40'
              : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800/80'
          }`}
        >
          {isSimulatorActive ? (
            <>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <Square className="h-3.5 w-3.5 fill-emerald-400 text-emerald-400" />
              <span>Simulator ON</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 fill-indigo-400 text-indigo-400" />
              <span>Start Live Simulation</span>
            </>
          )}
        </button>

        {/* Notification Bell */}
        <button className="relative p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-all">
          <Bell className="h-4 w-4" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-indigo-500" />
        </button>

        {/* Admin Profile */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-slate-800">
          <div className="h-8 w-8 rounded-full bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-300 font-bold text-xs">
            OP
          </div>
          <div className="hidden md:block">
            <p className="text-xs font-semibold text-slate-200 leading-tight">Ops Dispatcher</p>
            <p className="text-[10px] text-slate-400">Headquarters</p>
          </div>
        </div>
      </div>
    </header>
  );
}
