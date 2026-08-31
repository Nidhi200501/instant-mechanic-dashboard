'use client';

import React from 'react';
import { DollarSign, CalendarCheck, TrendingUp, Users, Clock, CheckCircle2 } from 'lucide-react';
import { DashboardStats } from '@/lib/api';

interface KpiCardsProps {
  stats?: DashboardStats;
  isLoading: boolean;
}

export default function KpiCards({ stats, isLoading }: KpiCardsProps) {
  if (isLoading || !stats) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-28 rounded-xl bg-slate-900 border border-slate-800 p-5 animate-pulse flex flex-col justify-between"
          >
            <div className="h-4 w-24 bg-slate-800 rounded" />
            <div className="h-7 w-32 bg-slate-800 rounded" />
          </div>
        ))}
      </div>
    );
  }

  const cards = [
    {
      title: 'Total Revenue',
      value: `$${stats.totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      growth: `+${stats.growthRates.revenue}% vs last month`,
      icon: DollarSign,
      iconBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      badgeBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    },
    {
      title: 'Total Bookings',
      value: stats.totalBookings.toLocaleString(),
      growth: `+${stats.growthRates.bookings}% growth`,
      icon: CalendarCheck,
      iconBg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      badgeBg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    },
    {
      title: "Today's Bookings",
      value: stats.todaysBookings.toString(),
      growth: `${stats.inProgressBookings} in progress right now`,
      icon: Clock,
      iconBg: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      badgeBg: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    },
    {
      title: 'Active Mechanics',
      value: `${stats.activeMechanicsCount} Online`,
      growth: `${stats.completedBookings} total jobs completed`,
      icon: Users,
      iconBg: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
      badgeBg: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className="bg-slate-900 border border-slate-800/80 rounded-xl p-5 hover:border-slate-700 transition-all duration-200 shadow-sm flex flex-col justify-between group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">{card.title}</span>
              <div className={`p-2 rounded-lg border ${card.iconBg}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              <h3 className="text-2xl font-bold text-slate-100 tracking-tight">{card.value}</h3>
              <p className="text-[11px] font-medium text-slate-400 mt-1 flex items-center gap-1">
                <TrendingUp className="h-3 w-3 text-emerald-400" />
                <span>{card.growth}</span>
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
