'use client';

import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { DashboardAnalytics } from '@/lib/api';
import { Activity, BarChart2 } from 'lucide-react';

interface AnalyticsChartsProps {
  analytics?: DashboardAnalytics;
  isLoading: boolean;
}

const STATUS_COLORS: Record<string, string> = {
  COMPLETED: '#10b981', // Emerald
  IN_PROGRESS: '#a855f7', // Purple
  ON_THE_WAY: '#06b6d4', // Cyan
  ASSIGNED: '#6366f1', // Indigo
  PENDING: '#f59e0b', // Amber
  CANCELLED: '#ef4444', // Red
};

export default function AnalyticsCharts({ analytics, isLoading }: AnalyticsChartsProps) {
  if (isLoading || !analytics) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 h-72 glass-card rounded-2xl p-5 animate-pulse hud-box" />
        <div className="h-72 glass-card rounded-2xl p-5 animate-pulse hud-box" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
      {/* 1. Revenue & Booking Volume Area Chart */}
      <div className="lg:col-span-2 glass-card glass-card-hover rounded-2xl p-5 border border-slate-800/90 hud-box flex flex-col justify-between">
        <div className="flex items-center justify-between mb-4 border-b border-slate-800/80 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-black text-slate-100 tracking-tight">REVENUE TELEMETRY & DISPATCH VOLUME</h4>
              <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                14-DAY MATRIX
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono mt-0.5">Real-time daily yield tracking</p>
          </div>
          
          <div className="flex items-center gap-4 text-xs font-mono">
            <span className="flex items-center gap-1.5 text-cyan-300 font-bold">
              <span className="h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-md shadow-cyan-400/80" /> Revenue ($)
            </span>
            <span className="flex items-center gap-1.5 text-pink-300 font-bold">
              <span className="h-2.5 w-2.5 rounded-full bg-pink-400 shadow-md shadow-pink-400/80" /> Bookings
            </span>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={analytics.revenueOverTime}>
              <defs>
                <linearGradient id="colorCyberRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.5} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="colorCyberBookings" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ec4899" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ec4899" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.6} />
              <XAxis dataKey="date" stroke="#64748b" fontSize={10} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#050914',
                  borderColor: '#06b6d4',
                  borderRadius: '12px',
                  color: '#f8fafc',
                  fontSize: '12px',
                  boxShadow: '0 10px 25px -5px rgba(6, 182, 212, 0.4)',
                }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                name="Revenue ($)"
                stroke="#06b6d4"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorCyberRevenue)"
              />
              <Area
                type="monotone"
                dataKey="bookings"
                name="Bookings"
                stroke="#ec4899"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorCyberBookings)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Status Breakdown Cyber Donut Chart */}
      <div className="glass-card glass-card-hover rounded-2xl p-5 border border-slate-800/90 hud-box flex flex-col justify-between">
        <div className="border-b border-slate-800/80 pb-3 flex items-center justify-between">
          <div>
            <h4 className="text-sm font-black text-slate-100 tracking-tight">STATUS DISTRIBUTION</h4>
            <p className="text-[11px] text-slate-400 font-mono">Live fleet breakdown</p>
          </div>
          <Activity className="h-4 w-4 text-cyan-400 animate-pulse" />
        </div>

        <div className="h-48 w-full relative my-2 flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={analytics.statusBreakdown}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={75}
                paddingAngle={4}
                dataKey="count"
                nameKey="status"
              >
                {analytics.statusBreakdown.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={STATUS_COLORS[entry.status] || '#94a3b8'}
                    stroke="rgba(255,255,255,0.1)"
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#050914',
                  borderColor: '#334155',
                  borderRadius: '12px',
                  color: '#f8fafc',
                  fontSize: '12px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-3 gap-2 border-t border-slate-800/80 pt-3">
          {analytics.statusBreakdown.map((item) => (
            <div key={item.status} className="p-2 rounded-xl bg-slate-950/80 border border-slate-800/80 text-center">
              <div className="flex items-center justify-center gap-1">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: STATUS_COLORS[item.status] || '#94a3b8' }}
                />
                <span className="text-[9px] font-mono text-slate-400 block font-bold truncate">
                  {item.status.replace(/_/g, ' ')}
                </span>
              </div>
              <span className="text-xs font-black font-mono text-slate-100">{item.count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
