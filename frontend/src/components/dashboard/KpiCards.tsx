'use client';

import React from 'react';
import { DollarSign, CalendarCheck, TrendingUp, Users, Clock, ArrowUpRight } from 'lucide-react';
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
            className="h-32 rounded-2xl glass-card p-5 animate-pulse flex flex-col justify-between"
          >
            <div className="h-4 w-28 bg-slate-800/60 rounded-md" />
            <div className="h-8 w-36 bg-slate-800/60 rounded-md" />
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
      gradient: 'from-emerald-500/20 via-teal-500/10 to-transparent',
      borderColor: 'hover:border-emerald-500/40',
      iconBg: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 shadow-emerald-500/20',
      badgeBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    },
    {
      title: 'Total Bookings',
      value: stats.totalBookings.toLocaleString(),
      growth: `+${stats.growthRates.bookings}% volume growth`,
      icon: CalendarCheck,
      gradient: 'from-indigo-500/20 via-purple-500/10 to-transparent',
      borderColor: 'hover:border-indigo-500/40',
      iconBg: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30 shadow-indigo-500/20',
      badgeBg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
    },
    {
      title: "Today's Bookings",
      value: stats.todaysBookings.toString(),
      growth: `${stats.inProgressBookings} active dispatching`,
      icon: Clock,
      gradient: 'from-amber-500/20 via-orange-500/10 to-transparent',
      borderColor: 'hover:border-amber-500/40',
      iconBg: 'bg-amber-500/20 text-amber-400 border-amber-500/30 shadow-amber-500/20',
      badgeBg: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    },
    {
      title: 'Active Mechanics',
      value: `${stats.activeMechanicsCount} Fleet Online`,
      growth: `${stats.completedBookings} jobs completed`,
      icon: Users,
      gradient: 'from-purple-500/20 via-indigo-500/10 to-transparent',
      borderColor: 'hover:border-purple-500/40',
      iconBg: 'bg-purple-500/20 text-purple-400 border-purple-500/30 shadow-purple-500/20',
      badgeBg: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className={`glass-card glass-card-hover rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between border border-slate-800/80 ${card.borderColor} group`}
          >
            {/* Ambient Background Gradient Glow */}
            <div className={`absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br ${card.gradient} blur-2xl group-hover:scale-150 transition-transform duration-500 pointer-events-none`} />

            <div className="flex items-center justify-between relative z-10">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">{card.title}</span>
              <div className={`p-2.5 rounded-xl border ${card.iconBg} shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>

            <div className="mt-4 relative z-10">
              <h3 className="text-2xl font-black text-slate-100 tracking-tight leading-none group-hover:translate-x-1 transition-transform duration-200">
                {card.value}
              </h3>
              <div className="mt-2.5 flex items-center justify-between">
                <p className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3 text-emerald-400" />
                  <span>{card.growth}</span>
                </p>
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-500 group-hover:text-slate-200 transition-colors" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
