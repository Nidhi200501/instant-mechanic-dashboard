'use client';

import React from 'react';
import {
  Wrench,
  LayoutDashboard,
  CalendarCheck,
  Users,
  BarChart3,
  Radio,
  Sparkles,
  Cpu,
  Zap,
  Activity,
  Navigation
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isConnected: boolean;
}

export default function Sidebar({ activeTab, setActiveTab, isConnected }: SidebarProps) {
  const navItems = [
    { id: 'overview', label: 'Telemetry Overview', icon: LayoutDashboard, tag: 'LIVE' },
    { id: 'bookings', label: 'Bookings Matrix', icon: CalendarCheck, tag: 'LOGS' },
    { id: 'mechanics', label: 'Fleet Mechanics', icon: Users, tag: 'GRID' },
    { id: 'map', label: 'GPS Radar Map', icon: Navigation, tag: 'RADAR' },
    { id: 'analytics', label: 'Revenue Analytics', icon: BarChart3, tag: 'DATA' },
  ];

  return (
    <aside className="w-64 bg-[#030612]/95 border-r border-slate-800/90 flex flex-col h-screen sticky top-0 z-30 shrink-0 backdrop-blur-2xl hud-box">
      
      {/* Cyber Brand Header */}
      <div className="p-5 border-b border-slate-800/90 flex items-center gap-3">
        <div className="relative h-11 w-11 rounded-2xl bg-gradient-to-br from-cyan-500 via-purple-600 to-pink-500 p-0.5 shadow-xl shadow-cyan-500/20 group cursor-pointer">
          <div className="h-full w-full bg-slate-950 rounded-[14px] flex items-center justify-center text-cyan-400 group-hover:text-pink-400 transition-colors">
            <Wrench className="h-5 w-5 transform -rotate-12 group-hover:rotate-0 transition-transform duration-300" />
          </div>
          <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-cyan-400 border-2 border-slate-950 animate-pulse" />
        </div>
        <div>
          <h1 className="font-black text-slate-100 tracking-tight text-base leading-none gradient-text-cyan">
            INSTANT MECHANIC
          </h1>
          <p className="text-[10px] font-mono text-cyan-400 font-bold tracking-widest uppercase mt-1 flex items-center gap-1">
            <Zap className="h-2.5 w-2.5 text-cyan-400 fill-cyan-400 animate-pulse" /> TELEMETRY v3.9
          </p>
        </div>
      </div>

      {/* Cyber Navigation Links */}
      <nav className="flex-1 p-4 space-y-2.5 overflow-y-auto">
        <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-500 px-3.5 mb-2 flex items-center justify-between">
          <span>NAVIGATION MATRIX</span>
          <Cpu className="h-3 w-3 text-cyan-500/70" />
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`btn-scroll-effect w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition-all duration-300 group relative ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-600 via-purple-600 to-pink-600 text-white shadow-xl shadow-cyan-500/25 border border-cyan-400/50 scale-[1.02]'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/90 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`h-4 w-4 transition-transform duration-300 group-hover:scale-110 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-cyan-400'}`} />
                <span className="tracking-wide">{item.label}</span>
              </div>

              <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border transition-all ${
                isActive
                  ? 'bg-white/20 border-white/40 text-white font-extrabold'
                  : 'bg-slate-900 border-slate-800 text-slate-500 group-hover:border-cyan-500/40 group-hover:text-cyan-400'
              }`}>
                {item.tag}
              </span>
            </button>
          );
        })}
      </nav>

      {/* System Telemetry Core Radar Widget */}
      <div className="p-4 border-t border-slate-800/90 bg-slate-950/90">
        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800/90 space-y-2 shadow-inner">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="relative flex items-center justify-center">
                <Radio className={`h-4 w-4 ${isConnected ? 'text-emerald-400' : 'text-amber-400'}`} />
                {isConnected && (
                  <span className="absolute h-5 w-5 rounded-full bg-emerald-500/30 animate-ping" />
                )}
              </div>
              <span className="text-xs font-bold font-mono text-slate-200">
                {isConnected ? 'WEBSOCKET' : 'POLLING'}
              </span>
            </div>
            <span className={`h-2.5 w-2.5 rounded-full ${
              isConnected ? 'bg-emerald-400 shadow-md shadow-emerald-400/80 ring-2 ring-emerald-500/30 animate-pulse' : 'bg-amber-400'
            }`} />
          </div>

          {/* Micro Telemetry Bar */}
          <div className="space-y-1 pt-1">
            <div className="flex justify-between text-[9px] font-mono text-slate-400">
              <span>SOCKET STREAM</span>
              <span className="text-cyan-400 font-bold">100% ONLINE</span>
            </div>
            <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-800">
              <div className="h-full bg-gradient-to-r from-cyan-400 via-purple-400 to-emerald-400 rounded-full w-full animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}

