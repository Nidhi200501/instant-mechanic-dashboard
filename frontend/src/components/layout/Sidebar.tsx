'use client';

import React from 'react';
import {
  Wrench,
  LayoutDashboard,
  MapPin,
  CalendarCheck,
  Users,
  BarChart3,
  Settings,
  Radio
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
    { id: 'mechanics', label: 'Mechanics', icon: Users },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-screen sticky top-0 z-30 shrink-0">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800 flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
          <Wrench className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-bold text-slate-100 tracking-tight text-base leading-tight">
            Instant Mechanic
          </h1>
          <p className="text-xs text-indigo-400 font-medium">Ops Control Center</p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 px-3 mb-2">
          Core Operations
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Connection & System Status Footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-900/50">
        <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/40 border border-slate-800">
          <div className="flex items-center gap-2.5">
            <Radio className={`h-4 w-4 ${isConnected ? 'text-emerald-400 animate-pulse' : 'text-amber-400'}`} />
            <div>
              <p className="text-xs font-semibold text-slate-200">
                {isConnected ? 'Live WebSockets' : 'Polling Sync'}
              </p>
              <p className="text-[10px] text-slate-400">
                {isConnected ? 'Real-time streaming' : '10s auto-refresh'}
              </p>
            </div>
          </div>
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              isConnected ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50' : 'bg-amber-500'
            }`}
          />
        </div>
      </div>
    </aside>
  );
}
