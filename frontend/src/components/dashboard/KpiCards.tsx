'use client';

import React from 'react';
import { DollarSign, CalendarCheck, TrendingUp, Users, Clock, ArrowUpRight, Cpu } from 'lucide-react';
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
            className="h-36 rounded-2xl glass-card p-5 animate-pulse flex flex-col justify-between hud-box"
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
      title: 'TOTAL REVENUE',
      value: `$${stats.totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      growth: `+${stats.growthRates.revenue}% MO-OVER-MO`,
      icon: DollarSign,
      gradient: 'from-cyan-500/25 via-emerald-500/10 to-transparent',
      borderColor: 'hover:border-cyan-400/60',
      iconBg: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40 shadow-cyan-500/20',
      textClass: 'gradient-text-cyan',
      progressWidth: '85%',
      tag: 'FINANCIAL',
    },
    {
      title: 'TOTAL DISPATCHES',
      value: stats.totalBookings.toLocaleString(),
      growth: `+${stats.growthRates.bookings}% VOLUME TREND`,
      icon: CalendarCheck,
      gradient: 'from-indigo-500/25 via-purple-500/10 to-transparent',
      borderColor: 'hover:border-indigo-400/60',
      iconBg: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/40 shadow-indigo-500/20',
      textClass: 'text-indigo-200',
      progressWidth: '92%',
      tag: 'BOOKINGS',
    },
    {
      title: "TODAY's TRAFFIC",
      value: stats.todaysBookings.toString(),
      growth: `${stats.inProgressBookings} ACTIVE ON-ROUTE`,
      icon: Clock,
      gradient: 'from-amber-500/25 via-orange-500/10 to-transparent',
      borderColor: 'hover:border-amber-400/60',
      iconBg: 'bg-amber-500/20 text-amber-300 border-amber-400/40 shadow-amber-500/20',
      textClass: 'gradient-text-amber',
      progressWidth: '65%',
      tag: 'LIVE FEED',
    },
    {
      title: 'FLEET MECHANICS',
      value: `${stats.activeMechanicsCount} UNITS`,
      growth: `${stats.completedBookings} JOBS FULFILLED`,
      icon: Users,
      gradient: 'from-pink-500/25 via-purple-500/10 to-transparent',
      borderColor: 'hover:border-pink-400/60',
      iconBg: 'bg-pink-500/20 text-pink-300 border-pink-400/40 shadow-pink-500/20',
      textClass: 'gradient-text-pink',
      progressWidth: '78%',
      tag: 'FLEET',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className={`glass-card glass-card-hover rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between border border-slate-800/90 ${card.borderColor} group hud-box transition-all duration-300`}
          >
            {/* Ambient Background Gradient Glow */}
            <div className={`absolute -right-10 -top-10 h-36 w-36 rounded-full bg-gradient-to-br ${card.gradient} blur-3xl group-hover:scale-150 transition-transform duration-500 pointer-events-none`} />

            {/* Top Telemetry Header */}
            <div className="flex items-center justify-between relative z-10">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold tracking-widest text-slate-400 uppercase">
                  {card.title}
                </span>
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-950/80 border border-slate-800 text-slate-400">
                  {card.tag}
                </span>
              </div>

              <div className={`p-2.5 rounded-xl border ${card.iconBg} shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>

            {/* Main Value Display */}
            <div className="mt-4 relative z-10 space-y-2">
              <h3 className={`text-2xl font-black tracking-tight leading-none ${card.textClass}`}>
                {card.value}
              </h3>

              {/* Progress Telemetry Meter Bar */}
              <div className="w-full bg-slate-950/90 rounded-full h-1.5 p-0.5 border border-slate-800/80 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-cyan-500 via-indigo-500 to-pink-500 rounded-full transition-all duration-1000"
                  style={{ width: card.progressWidth }}
                />
              </div>

              <div className="pt-1 flex items-center justify-between">
                <p className="text-[10px] font-mono font-bold text-slate-400 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3 text-cyan-400" />
                  <span>{card.growth}</span>
                </p>
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-500 group-hover:text-cyan-300 transition-colors" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
