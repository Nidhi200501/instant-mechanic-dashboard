'use client';

import React, { useState, useEffect } from 'react';
import { Search, Bell, Play, Square, Calendar, Sparkles, Activity, ShieldCheck, Command, Radio } from 'lucide-react';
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
  const [latency, setLatency] = useState(12);

  // Simulate subtle real-time ping updates
  useEffect(() => {
    const interval = setInterval(() => {
      setLatency(Math.floor(Math.random() * 6) + 8);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleToggleSimulator = async () => {
    try {
      setIsToggling(true);
      const res = await toggleSimulator();
      setIsSimulatorActive(res.isRunning);
      if (res.isRunning) {
        toast.success('Live Fleet Simulator Activated', {
          description: 'Booking statuses will automatically cycle every 10 seconds to simulate live operational traffic.',
        });
      } else {
        toast.info('Live Simulator Paused', {
          description: 'Live traffic simulation has been paused.',
        });
      }
    } catch (err) {
      toast.error('Failed to toggle simulator');
    } finally {
      setIsToggling(false);
    }
  };

  return (
    <header className="h-16 glass-header px-6 flex items-center justify-between sticky top-0 z-30 transition-all duration-300 hud-box">
      
      {/* Search Input with Focus Glow & Cyber Kbd Shortcut */}
      <div className="relative w-80 group">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-cyan-400 group-focus-within:text-cyan-300 transition-colors" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search bookings, mechanics, vehicles..."
          className="w-full bg-slate-950/90 border border-slate-800/90 rounded-xl pl-10 pr-12 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/80 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-300 shadow-inner"
        />
        <kbd className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] font-mono text-slate-400">
          <Command className="h-2.5 w-2.5" /> /
        </kbd>
      </div>

      {/* Center Telemetry System Status Badge */}
      <div className="hidden lg:flex items-center gap-4 px-4 py-1.5 rounded-xl bg-slate-950/90 border border-slate-800/90 text-xs font-mono text-slate-300 shadow-inner">
        <div className="flex items-center gap-1.5 text-emerald-400">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
          <span className="font-bold">SYSTEM ONLINE</span>
        </div>
        <span className="text-slate-700">|</span>
        <div className="flex items-center gap-1.5 text-slate-400">
          <Activity className="h-3.5 w-3.5 text-cyan-400 animate-pulse" />
          <span>LATENCY:</span>
          <span className="text-cyan-300 font-bold">{latency}ms</span>
        </div>
        <span className="text-slate-700">|</span>
        <div className="flex items-center gap-1.5 text-purple-400">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>AES-256</span>
        </div>
      </div>

      {/* Right Toolbar Controls */}
      <div className="flex items-center gap-3.5">
        
        {/* Date Filter Badge */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800/80 text-slate-300 text-xs font-medium shadow-sm">
          <Calendar className="h-3.5 w-3.5 text-cyan-400" />
          <span className="font-mono text-[11px]">30-DAY TELEMETRY</span>
        </div>

        {/* Live Simulator Toggle CTA with Scroll Effect */}
        <button
          onClick={handleToggleSimulator}
          disabled={isToggling}
          className={`btn-scroll-effect shimmer-button flex items-center gap-2.5 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 border shadow-lg ${
            isSimulatorActive
              ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white border-emerald-400/50 shadow-emerald-500/30'
              : 'bg-gradient-to-r from-cyan-600 via-purple-600 to-pink-600 text-white border-cyan-400/50 shadow-cyan-500/30'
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
              <span className="tracking-wide">START SIMULATION</span>
            </>
          )}
        </button>

        {/* Notifications Icon with Pulse Badge & Scroll Effect */}
        <button 
          aria-label="View notifications"
          className="btn-scroll-effect relative p-2 rounded-xl text-slate-400 hover:text-slate-100 bg-slate-950/80 hover:bg-slate-900 border border-slate-800/90 transition-all duration-200 active:scale-95"
        >
          <Bell className="h-4 w-4 text-slate-300" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-cyan-400" />
        </button>

        {/* Dispatcher Avatar */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-slate-800/80">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-cyan-500 via-purple-500 to-pink-500 p-0.5 shadow-md shadow-cyan-500/20">
            <div className="h-full w-full bg-slate-950 rounded-[10px] flex items-center justify-center text-cyan-300 font-extrabold text-xs font-mono">
              HQ
            </div>
          </div>
          <div className="hidden md:block">
            <p className="text-xs font-bold text-slate-200 leading-tight">Chief Dispatcher</p>
            <p className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> MAIN MATRIX
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}

