'use client';

import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  User,
  Car,
  Wrench,
  Loader2,
  Sparkles,
  Zap,
  Download,
  Eye
} from 'lucide-react';
import { Booking, updateBookingStatus } from '@/lib/api';
import { toast } from 'sonner';
import BookingDetailModal from './BookingDetailModal';

interface BookingsTableProps {
  bookings: Booking[];
  totalBookings: number;
  page: number;
  setPage: (p: number) => void;
  totalPages: number;
  statusFilter: string;
  setStatusFilter: (s: string) => void;
  isLoading: boolean;
  onRefresh: () => void;
}

const STATUS_BADGES: Record<string, { label: string; bg: string; text: string; border: string }> = {
  PENDING: { label: 'PENDING', bg: 'bg-amber-500/15', text: 'text-amber-300', border: 'border-amber-500/40 shadow-amber-500/10' },
  ASSIGNED: { label: 'ASSIGNED', bg: 'bg-indigo-500/15', text: 'text-indigo-300', border: 'border-indigo-500/40 shadow-indigo-500/10' },
  ON_THE_WAY: { label: 'ON THE WAY', bg: 'bg-cyan-500/15', text: 'text-cyan-300', border: 'border-cyan-500/40 shadow-cyan-500/10' },
  IN_PROGRESS: { label: 'IN PROGRESS', bg: 'bg-purple-500/15', text: 'text-purple-300', border: 'border-purple-500/40 shadow-purple-500/10' },
  COMPLETED: { label: 'COMPLETED', bg: 'bg-emerald-500/15', text: 'text-emerald-300', border: 'border-emerald-500/40 shadow-emerald-500/10' },
  CANCELLED: { label: 'CANCELLED', bg: 'bg-rose-500/15', text: 'text-rose-300', border: 'border-rose-500/40 shadow-rose-500/10' },
};

export default function BookingsTable({
  bookings,
  totalBookings,
  page,
  setPage,
  totalPages,
  statusFilter,
  setStatusFilter,
  isLoading,
  onRefresh,
}: BookingsTableProps) {
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  const tabs = [
    { id: 'ALL', label: 'All Dispatches' },
    { id: 'PENDING', label: 'Pending' },
    { id: 'IN_PROGRESS', label: 'In Progress' },
    { id: 'COMPLETED', label: 'Completed' },
    { id: 'CANCELLED', label: 'Cancelled' },
  ];

  const handleStatusChange = async (bookingId: string, newStatus: string) => {
    try {
      setUpdatingId(bookingId);
      await updateBookingStatus(bookingId, newStatus);
      toast.success(`Dispatch status updated to ${newStatus}`);
      onRefresh();
    } catch (err) {
      toast.error('Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleExportCSV = () => {
    if (!bookings.length) return;
    const headers = ['Booking Code', 'Customer', 'Phone', 'Vehicle', 'Service', 'Mechanic', 'Status', 'Amount', 'Date'];
    const rows = bookings.map((b) => [
      b.bookingCode,
      b.customer?.name || '',
      b.customer?.phone || '',
      `${b.vehicleMake} ${b.vehicleModel} (${b.vehicleRegNo})`,
      b.service?.name || '',
      b.mechanic?.name || 'UNASSIGNED',
      b.status,
      b.amount,
      new Date(b.createdAt).toISOString(),
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.map((cell) => `"${cell}"`).join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `instant_mechanic_dispatches_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Dispatches telemetry exported to CSV successfully!');
  };

  return (
    <>
      <div className="glass-card glass-card-hover rounded-2xl overflow-hidden border border-slate-800/90 shadow-2xl transition-all duration-300 hud-box">
        
        {/* Table Header Controls */}
        <div className="p-5 border-b border-slate-800/90 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-950/60">
          
          {/* Filter Tabs */}
          <div className="flex items-center gap-1.5 bg-slate-950/90 p-1.5 rounded-xl border border-slate-800/90 w-full sm:w-auto overflow-x-auto shadow-inner">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setStatusFilter(tab.id);
                  setPage(1);
                }}
                className={`btn-scroll-effect px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all duration-300 whitespace-nowrap active:scale-95 ${
                  statusFilter === tab.id
                    ? 'bg-gradient-to-r from-cyan-600 via-purple-600 to-pink-600 text-white shadow-lg shadow-cyan-500/30 border border-cyan-400/40'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/60'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Export CSV CTA & Counter Telemetry Badge */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleExportCSV}
              className="btn-scroll-effect flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-300 font-mono font-bold text-xs shadow-sm transition-all"
            >
              <Download className="h-3.5 w-3.5 text-cyan-400" />
              <span>EXPORT CSV</span>
            </button>
            <div className="text-xs font-mono text-slate-400 hidden lg:flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
              <span>SHOWING <strong className="text-cyan-300 font-bold">{bookings.length}</strong> OF <strong className="text-slate-100 font-bold">{totalBookings}</strong></span>
            </div>
          </div>
        </div>

      {/* Table Data Container */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950/90 text-slate-400 font-mono font-bold border-b border-slate-800/90 uppercase tracking-widest text-[10px]">
            <tr>
              <th className="py-4 px-4">CODE</th>
              <th className="py-4 px-4">CUSTOMER</th>
              <th className="py-4 px-4">VEHICLE</th>
              <th className="py-4 px-4">SERVICE</th>
              <th className="py-4 px-4">MECHANIC UNIT</th>
              <th className="py-4 px-4">STATUS</th>
              <th className="py-4 px-4">YIELD</th>
              <th className="py-4 px-4">TIMESTAMP</th>
              <th className="py-4 px-4 text-right">ACTION</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-slate-200 font-medium">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td colSpan={9} className="py-5 px-4">
                    <div className="h-4 bg-slate-800/60 rounded-md w-full" />
                  </td>
                </tr>
              ))
            ) : bookings.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-16 text-center text-slate-500 font-mono">
                  No active operational dispatches found matching criteria.
                </td>
              </tr>
            ) : (
              bookings.map((b) => {
                const badge = STATUS_BADGES[b.status] || STATUS_BADGES.PENDING;
                const formattedDate = new Date(b.createdAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <tr key={b.id} className="hover:bg-cyan-950/20 transition-colors duration-150 group">
                    {/* Booking ID */}
                    <td className="py-4 px-4 font-mono font-bold text-cyan-400">
                      <button
                        onClick={() => setSelectedBooking(b)}
                        className="flex items-center gap-1.5 hover:text-cyan-300 hover:underline transition-all group-hover:translate-x-0.5"
                      >
                        <Eye className="h-3.5 w-3.5 text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                        <span>{b.bookingCode}</span>
                      </button>
                    </td>

                    {/* Customer */}
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-xl bg-slate-900 flex items-center justify-center text-slate-300 font-bold overflow-hidden border border-slate-700/80 shadow-sm shrink-0">
                          {b.customer?.avatar ? (
                            <img src={b.customer.avatar} alt={b.customer.name} className="h-full w-full object-cover" />
                          ) : (
                            <User className="h-4 w-4 text-slate-400" />
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-slate-100">{b.customer?.name || 'Customer'}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{b.customer?.phone}</p>
                        </div>
                      </div>
                    </td>

                    {/* Vehicle */}
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <Car className="h-4 w-4 text-slate-400 shrink-0" />
                        <div>
                          <p className="font-semibold text-slate-200">{b.vehicleMake} {b.vehicleModel}</p>
                          <span className="text-[10px] bg-slate-950 text-cyan-300 px-2 py-0.5 rounded-md font-mono border border-slate-800">
                            {b.vehicleRegNo}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Service */}
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <Wrench className="h-3.5 w-3.5 text-pink-400 shrink-0" />
                        <span className="font-semibold text-slate-200">{b.service?.name || 'General Repair'}</span>
                      </div>
                    </td>

                    {/* Mechanic */}
                    <td className="py-4 px-4">
                      {b.mechanic ? (
                        <div className="flex items-center gap-2">
                          <img
                            src={b.mechanic.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${b.mechanic.name}`}
                            alt={b.mechanic.name}
                            className="h-6 w-6 rounded-full object-cover border border-cyan-500/50 shrink-0"
                          />
                          <div>
                            <p className="font-semibold text-slate-200">{b.mechanic.name}</p>
                            <p className="text-[10px] font-mono text-amber-400">★ {b.mechanic.rating}</p>
                          </div>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-500 font-mono italic">UNASSIGNED</span>
                      )}
                    </td>

                    {/* Status Badge */}
                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold border ${badge.bg} ${badge.text} ${badge.border} shadow-sm`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current animate-ping" />
                        {badge.label}
                      </span>
                    </td>

                    {/* Amount */}
                    <td className="py-4 px-4 font-black font-mono text-cyan-300 text-sm">
                      ${b.amount.toFixed(2)}
                    </td>

                    {/* Timestamp */}
                    <td className="py-4 px-4 text-slate-400 text-[11px] font-mono">
                      {formattedDate}
                    </td>

                    {/* Quick Action Selector */}
                    <td className="py-4 px-4 text-right">
                      {updatingId === b.id ? (
                        <Loader2 className="h-4 w-4 text-cyan-400 animate-spin ml-auto" />
                      ) : (
                        <select
                          value={b.status}
                          onChange={(e) => handleStatusChange(b.id, e.target.value)}
                          className="bg-slate-950 border border-slate-800 text-slate-300 text-[11px] font-mono font-semibold rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 cursor-pointer shadow-sm hover:border-slate-700 transition-all"
                        >
                          <option value="PENDING">Set Pending</option>
                          <option value="ASSIGNED">Set Assigned</option>
                          <option value="ON_THE_WAY">Set On The Way</option>
                          <option value="IN_PROGRESS">Set In Progress</option>
                          <option value="COMPLETED">Set Completed</option>
                          <option value="CANCELLED">Set Cancelled</option>
                        </select>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="p-4 border-t border-slate-800/90 flex items-center justify-between bg-slate-950/80">
        <p className="text-xs font-mono text-slate-400">
          PAGE <strong className="text-cyan-300 font-bold">{page}</strong> OF{' '}
          <strong className="text-slate-100 font-bold">{totalPages || 1}</strong>
        </p>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
            className="btn-scroll-effect px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white disabled:opacity-40 text-xs font-mono font-bold flex items-center gap-1.5 transition-all active:scale-95 shadow-sm"
          >
            <ChevronLeft className="h-4 w-4" /> PREV
          </button>
          <button
            onClick={() => setPage(Math.min(totalPages, page + 1))}
            disabled={page >= totalPages}
            className="btn-scroll-effect px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white disabled:opacity-40 text-xs font-mono font-bold flex items-center gap-1.5 transition-all active:scale-95 shadow-sm"
          >
            NEXT <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>

      {/* Booking Detailed Modal */}
      <BookingDetailModal
        booking={selectedBooking}
        onClose={() => setSelectedBooking(null)}
        onRefresh={onRefresh}
      />
    </>
  );
}
