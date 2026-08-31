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
  ShieldCheck
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isConnected: boolean;
}

export default function Sidebar({ activeTab, setActiveTab, isConnected }: SidebarProps) {
  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'bookings', label: 'Bookings Table', icon: CalendarCheck },
    { id: 'mechanics', label: 'Fleet Mechanics', icon: Users },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  ];

  return (
    <aside className="w-64 bg-[#090d16]/90 border-r border-slate-800/80 flex flex-col h-screen sticky top-0 z-30 shrink-0 backdrop-blur-xl">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800/80 flex items-center gap-3">
        <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-xl shadow-indigo-500/25 ring-1 ring-white/20">
          <Wrench className="h-5 w-5 transform -rotate-12" />
        </div>
        <div>
          <h1 className="font-extrabold text-slate-100 tracking-tight text-base leading-none gradient-text">
            Instant Mechanic
          </h1>
          <p className="text-[11px] text-indigo-400 font-semibold tracking-wider uppercase mt-1 flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-indigo-400" /> Ops Control
          </p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-3.5 mb-3">
          Dispatch & Operations
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-bold transition-all duration-200 group relative ${
                isActive
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-600/30 ring-1 ring-white/20'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
              }`}
            >
              <Icon className={`h-4 w-4 transition-transform duration-200 group-hover:scale-110 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-indigo-400'}`} />
              <span className="tracking-wide">{item.label}</span>

              {isActive && (
                <span className="absolute right-3 h-2 w-2 rounded-full bg-white shadow-sm shadow-white animate-pulse" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Live Connection Radar Footer */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/40">
        <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between shadow-inner">
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center">
              <Radio className={`h-4 w-4 ${isConnected ? 'text-emerald-400' : 'text-amber-400'}`} />
              {isConnected && (
                <span className="absolute h-5 w-5 rounded-full bg-emerald-500/30 animate-ping" />
              )}
            </div>
            <div>
              <p className="text-xs font-extrabold text-slate-200">
                {isConnected ? 'Real-Time Sync' : 'Polling Sync'}
              </p>
              <p className="text-[10px] font-medium text-slate-400">
                {isConnected ? 'Socket.io Stream' : '10s Refresh'}
              </p>
            </div>
          </div>
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              isConnected ? 'bg-emerald-400 shadow-lg shadow-emerald-400/80 ring-2 ring-emerald-500/40' : 'bg-amber-400'
            }`}
          />
        </div>
      </div>
    </aside>
  );
}
