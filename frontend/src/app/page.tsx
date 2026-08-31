'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import KpiCards from '@/components/dashboard/KpiCards';
import AnalyticsCharts from '@/components/dashboard/AnalyticsCharts';
import BookingsTable from '@/components/dashboard/BookingsTable';
import MechanicsGrid from '@/components/dashboard/MechanicsGrid';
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
          {/* Top Welcome Title */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-xl font-bold text-slate-100 tracking-tight">
                Instant Mechanic Operations Control
              </h2>
              <p className="text-xs text-slate-400">
                Real-time dispatch, active mechanic fleet tracking, and live revenue analytics
              </p>
            </div>

            {/* Quick Filter Navigation */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('overview')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'overview'
                    ? 'bg-slate-800 text-slate-100 border border-slate-700'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('bookings')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'bookings'
                    ? 'bg-slate-800 text-slate-100 border border-slate-700'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Live Bookings Table
              </button>
              <button
                onClick={() => setActiveTab('mechanics')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'mechanics'
                    ? 'bg-slate-800 text-slate-100 border border-slate-700'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Fleet Mechanics ({mechanics?.length || 0})
              </button>
            </div>
          </div>

          {/* Tab 1: Overview */}
          {activeTab === 'overview' && (
            <>
              <KpiCards stats={stats} isLoading={isStatsLoading} />
              <AnalyticsCharts analytics={analytics} isLoading={isAnalyticsLoading} />

              <div className="mt-8">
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

          {/* Tab 3: Fleet Mechanics */}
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

          {/* Tab 4: Analytics Dedicated */}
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
