'use client';

import React, { useState } from 'react';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  User,
  Car,
  Wrench,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
} from 'lucide-react';
import { Booking, updateBookingStatus } from '@/lib/api';
import { toast } from 'sonner';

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
  PENDING: { label: 'PENDING', bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/30' },
  ASSIGNED: { label: 'ASSIGNED', bg: 'bg-indigo-500/10', text: 'text-indigo-400', border: 'border-indigo-500/30' },
  ON_THE_WAY: { label: 'ON THE WAY', bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/30' },
  IN_PROGRESS: { label: 'IN PROGRESS', bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/30' },
  COMPLETED: { label: 'COMPLETED', bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/30' },
  CANCELLED: { label: 'CANCELLED', bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'border-rose-500/30' },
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

  const tabs = [
    { id: 'ALL', label: 'All Bookings' },
    { id: 'PENDING', label: 'Pending' },
    { id: 'IN_PROGRESS', label: 'In Progress' },
    { id: 'COMPLETED', label: 'Completed' },
    { id: 'CANCELLED', label: 'Cancelled' },
  ];

  const handleStatusChange = async (bookingId: string, newStatus: string) => {
    try {
      setUpdatingId(bookingId);
      await updateBookingStatus(bookingId, newStatus);
      toast.success(`Booking status updated to ${newStatus}`);
      onRefresh();
    } catch (err) {
      toast.error('Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
      {/* Table Header Controls */}
      <div className="p-4 border-b border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 w-full sm:w-auto overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setStatusFilter(tab.id);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all whitespace-nowrap ${
                statusFilter === tab.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Total Stats indicator */}
        <div className="text-xs text-slate-400">
          Showing <span className="font-semibold text-slate-200">{bookings.length}</span> of{' '}
          <span className="font-semibold text-slate-200">{totalBookings}</span> results
        </div>
      </div>

      {/* Table Body */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950/60 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider text-[10px]">
            <tr>
              <th className="py-3.5 px-4">Booking ID</th>
              <th className="py-3.5 px-4">Customer</th>
              <th className="py-3.5 px-4">Vehicle</th>
              <th className="py-3.5 px-4">Service</th>
              <th className="py-3.5 px-4">Assigned Mechanic</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Amount</th>
              <th className="py-3.5 px-4">Date & Time</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-slate-200">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td colSpan={9} className="py-4 px-4">
                    <div className="h-4 bg-slate-800 rounded w-full" />
                  </td>
                </tr>
              ))
            ) : bookings.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-12 text-center text-slate-500">
                  No bookings found matching criteria.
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
                  <tr key={b.id} className="hover:bg-slate-800/40 transition-colors">
                    {/* Booking ID */}
                    <td className="py-3.5 px-4 font-mono font-semibold text-indigo-400">
                      {b.bookingCode}
                    </td>

                    {/* Customer */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="h-7 w-7 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 font-bold overflow-hidden border border-slate-700">
                          {b.customer?.avatar ? (
                            <img src={b.customer.avatar} alt={b.customer.name} className="h-full w-full object-cover" />
                          ) : (
                            <User className="h-3.5 w-3.5 text-slate-400" />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-100">{b.customer?.name || 'Unknown'}</p>
                          <p className="text-[10px] text-slate-400">{b.customer?.phone}</p>
                        </div>
                      </div>
                    </td>

                    {/* Vehicle */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        <Car className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <div>
                          <p className="font-medium text-slate-200">{b.vehicleMake} {b.vehicleModel}</p>
                          <span className="text-[10px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded font-mono">
                            {b.vehicleRegNo}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Service */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        <Wrench className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                        <span className="font-medium">{b.service?.name || 'General Service'}</span>
                      </div>
                    </td>

                    {/* Mechanic */}
                    <td className="py-3.5 px-4">
                      {b.mechanic ? (
                        <div className="flex items-center gap-2">
                          <img
                            src={b.mechanic.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${b.mechanic.name}`}
                            alt={b.mechanic.name}
                            className="h-6 w-6 rounded-full object-cover border border-slate-700"
                          />
                          <div>
                            <p className="font-medium text-slate-200">{b.mechanic.name}</p>
                            <p className="text-[10px] text-amber-400">★ {b.mechanic.rating}</p>
                          </div>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-500 italic">Unassigned</span>
                      )}
                    </td>

                    {/* Status Badge */}
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border ${badge.bg} ${badge.text} ${badge.border}`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {badge.label}
                      </span>
                    </td>

                    {/* Amount */}
                    <td className="py-3.5 px-4 font-bold text-slate-100">
                      ${b.amount.toFixed(2)}
                    </td>

                    {/* Timestamp */}
                    <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                      {formattedDate}
                    </td>

                    {/* Action Dropdown */}
                    <td className="py-3.5 px-4 text-right">
                      {updatingId === b.id ? (
                        <Loader2 className="h-4 w-4 text-indigo-400 animate-spin ml-auto" />
                      ) : (
                        <select
                          value={b.status}
                          onChange={(e) => handleStatusChange(b.id, e.target.value)}
                          className="bg-slate-950 border border-slate-800 text-slate-300 text-[11px] rounded px-2 py-1 focus:outline-none focus:border-indigo-500 cursor-pointer"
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
      <div className="p-4 border-t border-slate-800 flex items-center justify-between bg-slate-950/40">
        <p className="text-xs text-slate-400">
          Page <span className="font-semibold text-slate-200">{page}</span> of{' '}
          <span className="font-semibold text-slate-200">{totalPages || 1}</span>
        </p>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
            className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 disabled:opacity-40 text-xs font-medium flex items-center gap-1 transition-all"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Previous
          </button>
          <button
            onClick={() => setPage(Math.min(totalPages, page + 1))}
            disabled={page >= totalPages}
            className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 disabled:opacity-40 text-xs font-medium flex items-center gap-1 transition-all"
          >
            Next <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
