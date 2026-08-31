'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import KpiCards from '@/components/dashboard/KpiCards';
import AnalyticsCharts from '@/components/dashboard/AnalyticsCharts';
import BookingsTable from '@/components/dashboard/BookingsTable';
import MechanicsGrid from '@/components/dashboard/MechanicsGrid';
import MechanicsMap from '@/components/dashboard/MechanicsMap';
import { useLiveOperations } from '@/hooks/useLiveOperations';

import {
  fetchDashboardStats,
  fetchDashboardAnalytics,
  fetchBookings,
  fetchMechanics,
  fetchSimulatorStatus
} from '@/lib/api';

import ScrollProgressDock from '@/components/layout/ScrollProgressDock';

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  // Real-time operations socket & simulator hook
  const { isConnected, isSimulatorActive, setIsSimulatorActive } = useLiveOperations();

  // Initial check for simulator status
  useQuery({
    queryKey: ['simulator-status'],
    queryFn: async () => {
      const res = await fetchSimulatorStatus();
      setIsSimulatorActive(res.isRunning);
      return res;
    },
  });

  // Query 1: Dashboard Stats (KPIs)
  const { data: stats, isLoading: isStatsLoading, refetch: refetchStats } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: fetchDashboardStats,
    refetchInterval: isConnected ? false : 10000, // Fallback polling if WS disconnected
  });

  // Query 2: Dashboard Analytics (Charts)
  const { data: analytics, isLoading: isAnalyticsLoading } = useQuery({
    queryKey: ['dashboard-analytics'],
    queryFn: fetchDashboardAnalytics,
    refetchInterval: isConnected ? false : 10000,
  });

  // Query 3: Bookings Table
  const { data: bookingsData, isLoading: isBookingsLoading, refetch: refetchBookings } = useQuery({
    queryKey: ['bookings', page, searchQuery, statusFilter],
    queryFn: () =>
      fetchBookings({
        page,
        limit: 10,
        search: searchQuery,
        status: statusFilter,
      }),
    refetchInterval: isConnected ? false : 10000,
  });

  // Query 4: Mechanics Grid
  const { data: mechanics, isLoading: isMechanicsLoading } = useQuery({
    queryKey: ['mechanics'],
    queryFn: fetchMechanics,
    refetchInterval: isConnected ? false : 10000,
  });

  const handleRefreshAll = () => {
    refetchStats();
    refetchBookings();
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isConnected={isConnected}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Header
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          isSimulatorActive={isSimulatorActive}
          setIsSimulatorActive={setIsSimulatorActive}
        />

        <main className="p-6 max-w-7xl w-full mx-auto space-y-6">
          
          {/* Live Marquee Operational Ticker */}
          <div className="overflow-hidden rounded-xl bg-slate-950/80 border border-cyan-500/30 p-2.5 shadow-xl backdrop-blur-md hud-box">
            <div className="animate-ticker text-xs font-mono text-cyan-300 gap-8 items-center">
              <span className="flex items-center gap-2 shrink-0">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                <strong className="text-white">LIVE TELEMETRY:</strong> Sector 4 Engine Tow Dispatched (Mech #102)
              </span>
              <span className="text-slate-600">•</span>
              <span className="flex items-center gap-2 shrink-0">
                <strong className="text-purple-400">FLUID AUDIT:</strong> EV Battery Jumpstart Completed ($240.00)
              </span>
              <span className="text-slate-600">•</span>
              <span className="flex items-center gap-2 shrink-0">
                <strong className="text-cyan-400">FLEET DISPATCH:</strong> 8 Mechanics Currently Active On Route
              </span>
              <span className="text-slate-600">•</span>
              <span className="flex items-center gap-2 shrink-0">
                <strong className="text-amber-400">LATENCY:</strong> Socket.io 100% Stream Sync Active
              </span>
              {/* Duplicate for smooth infinite ticker loop */}
              <span className="flex items-center gap-2 shrink-0">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                <strong className="text-white">LIVE TELEMETRY:</strong> Sector 4 Engine Tow Dispatched (Mech #102)
              </span>
              <span className="text-slate-600">•</span>
              <span className="flex items-center gap-2 shrink-0">
                <strong className="text-purple-400">FLUID AUDIT:</strong> EV Battery Jumpstart Completed ($240.00)
              </span>
            </div>
          </div>

          {/* Top Welcome Title */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/90 pb-4">
            <div>
              <h2 className="text-2xl font-black text-slate-100 tracking-tight gradient-text-cyan">
                Instant Fleet Operations Control
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Real-time dispatch, active mechanic fleet tracking, and live revenue analytics
              </p>
            </div>

            {/* Quick Filter Navigation Buttons with Scroll Effects */}
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setActiveTab('overview')}
                className={`btn-scroll-effect px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'overview'
                    ? 'bg-gradient-to-r from-cyan-600 via-purple-600 to-pink-600 text-white border border-cyan-400/50 shadow-lg shadow-cyan-500/25'
                    : 'bg-slate-950/80 text-slate-400 hover:text-slate-100 border border-slate-800'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('bookings')}
                className={`btn-scroll-effect px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'bookings'
                    ? 'bg-gradient-to-r from-cyan-600 via-purple-600 to-pink-600 text-white border border-cyan-400/50 shadow-lg shadow-cyan-500/25'
                    : 'bg-slate-950/80 text-slate-400 hover:text-slate-100 border border-slate-800'
                }`}
              >
                Live Bookings
              </button>
              <button
                onClick={() => setActiveTab('mechanics')}
                className={`btn-scroll-effect px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'mechanics'
                    ? 'bg-gradient-to-r from-cyan-600 via-purple-600 to-pink-600 text-white border border-cyan-400/50 shadow-lg shadow-cyan-500/25'
                    : 'bg-slate-950/80 text-slate-400 hover:text-slate-100 border border-slate-800'
                }`}
              >
                Fleet Grid ({mechanics?.length || 0})
              </button>
              <button
                onClick={() => setActiveTab('map')}
                className={`btn-scroll-effect px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'map'
                    ? 'bg-gradient-to-r from-cyan-600 via-purple-600 to-pink-600 text-white border border-cyan-400/50 shadow-lg shadow-cyan-500/25'
                    : 'bg-slate-950/80 text-slate-400 hover:text-slate-100 border border-slate-800'
                }`}
              >
                GPS Radar Map
              </button>
            </div>
          </div>

          {/* Tab 1: Overview */}
          {activeTab === 'overview' && (
            <>
              <KpiCards stats={stats} isLoading={isStatsLoading} />
              <AnalyticsCharts analytics={analytics} isLoading={isAnalyticsLoading} />

              <div className="mt-8 space-y-6">
                <MechanicsMap mechanics={mechanics || []} isLoading={isMechanicsLoading} />
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-base font-bold text-slate-100">Live Recent Bookings</h3>
                    <button
                      onClick={() => setActiveTab('bookings')}
                      className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
                    >
                      View All Bookings →
                    </button>
                  </div>
                  <BookingsTable
                    bookings={bookingsData?.data || []}
                    totalBookings={bookingsData?.meta?.total || 0}
                    page={page}
                    setPage={setPage}
                    totalPages={bookingsData?.meta?.totalPages || 1}
                    statusFilter={statusFilter}
                    setStatusFilter={setStatusFilter}
                    isLoading={isBookingsLoading}
                    onRefresh={handleRefreshAll}
                  />
                </div>
              </div>
            </>
          )}

          {/* Tab 2: Bookings Table Dedicated */}
          {activeTab === 'bookings' && (
            <div className="space-y-4">
              <KpiCards stats={stats} isLoading={isStatsLoading} />
              <BookingsTable
                bookings={bookingsData?.data || []}
                totalBookings={bookingsData?.meta?.total || 0}
                page={page}
                setPage={setPage}
                totalPages={bookingsData?.meta?.totalPages || 1}
                statusFilter={statusFilter}
                setStatusFilter={setStatusFilter}
                isLoading={isBookingsLoading}
                onRefresh={handleRefreshAll}
              />
            </div>
          )}

          {/* Tab 3: Fleet Mechanics Grid */}
          {activeTab === 'mechanics' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-100">Mechanics Fleet Dispatch</h3>
                  <p className="text-xs text-slate-400">
                    Real-time status, ratings, and current active jobs across the fleet
                  </p>
                </div>
              </div>
              <MechanicsGrid mechanics={mechanics || []} isLoading={isMechanicsLoading} />
            </div>
          )}

          {/* Tab 4: Mechanics Radar Map Dedicated */}
          {activeTab === 'map' && (
            <div className="space-y-4">
              <MechanicsMap mechanics={mechanics || []} isLoading={isMechanicsLoading} />
            </div>
          )}

          {/* Tab 5: Analytics Dedicated */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <KpiCards stats={stats} isLoading={isStatsLoading} />
              <AnalyticsCharts analytics={analytics} isLoading={isAnalyticsLoading} />
            </div>
          )}
        </main>
      </div>

      {/* Floating HUD Emergency Dispatch & Progress Controller */}
      <ScrollProgressDock
        isSimulatorActive={isSimulatorActive}
        onTriggerSimulator={() => setIsSimulatorActive(true)}
      />
    </div>
  );
}
