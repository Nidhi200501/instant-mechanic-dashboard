'use client';

import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { DashboardAnalytics } from '@/lib/api';

interface AnalyticsChartsProps {
  analytics?: DashboardAnalytics;
  isLoading: boolean;
}

const STATUS_COLORS: Record<string, string> = {
  COMPLETED: '#10b981', // Emerald
  IN_PROGRESS: '#8b5cf6', // Purple
  ON_THE_WAY: '#3b82f6', // Blue
  ASSIGNED: '#6366f1', // Indigo
  PENDING: '#f59e0b', // Amber
  CANCELLED: '#ef4444', // Red
};

const CATEGORY_COLORS: Record<string, string> = {
  REPAIR: '#6366f1',
  MAINTENANCE: '#10b981',
  EMERGENCY: '#f59e0b',
};

export default function AnalyticsCharts({ analytics, isLoading }: AnalyticsChartsProps) {
  if (isLoading || !analytics) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 h-72 bg-slate-900 border border-slate-800 rounded-xl p-5 animate-pulse" />
        <div className="h-72 bg-slate-900 border border-slate-800 rounded-xl p-5 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
      {/* 1. Revenue & Booking Volume over last 14 days */}
      <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-sm font-semibold text-slate-100">Revenue & Booking Volume</h4>
            <p className="text-xs text-slate-400">Daily performance trends for the last 14 days</p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-slate-300">
              <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" /> Revenue ($)
            </span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" /> Bookings
            </span>
          </div>
        </div>
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={analytics.revenueOverTime}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '8px',
                  color: '#f8fafc',
                  fontSize: '12px',
                }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                name="Revenue ($)"
                stroke="#6366f1"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorRevenue)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Status Breakdown Donut Chart */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
        <div>
          <h4 className="text-sm font-semibold text-slate-100">Booking Status Breakdown</h4>
          <p className="text-xs text-slate-400">Distribution across active states</p>
        </div>
        <div className="h-44 w-full relative my-2">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={analytics.statusBreakdown}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={75}
                paddingAngle={3}
                dataKey="count"
                nameKey="status"
              >
                {analytics.statusBreakdown.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={STATUS_COLORS[entry.status] || '#94a3b8'}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '8px',
                  color: '#f8fafc',
                  fontSize: '12px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="grid grid-cols-3 gap-2 border-t border-slate-800 pt-3">
          {analytics.statusBreakdown.map((item) => (
            <div key={item.status} className="text-center">
              <span
                className="inline-block h-2 w-2 rounded-full mr-1"
                style={{ backgroundColor: STATUS_COLORS[item.status] || '#94a3b8' }}
              />
              <span className="text-[10px] text-slate-400 block font-medium">
                {item.status.replace(/_/g, ' ')}
              </span>
              <span className="text-xs font-bold text-slate-200">{item.count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
