'use client';

import React from 'react';
import {
  X,
  User,
  Car,
  Wrench,
  Calendar,
  Clock,
  DollarSign,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Phone,
  Mail,
  MapPin,
  Star,
  Zap,
  Activity
} from 'lucide-react';
import { Booking, updateBookingStatus } from '@/lib/api';
import { toast } from 'sonner';

interface BookingDetailModalProps {
  booking: Booking | null;
  onClose: () => void;
  onRefresh: () => void;
}

const STATUS_STEPS = ['PENDING', 'ASSIGNED', 'ON_THE_WAY', 'IN_PROGRESS', 'COMPLETED'];

export default function BookingDetailModal({
  booking,
  onClose,
  onRefresh,
}: BookingDetailModalProps) {
  if (!booking) return null;

  const currentStepIdx = STATUS_STEPS.indexOf(booking.status);
  const isCancelled = booking.status === 'CANCELLED';

  const handleStatusUpdate = async (newStatus: string) => {
    try {
      await updateBookingStatus(booking.id, newStatus);
      toast.success(`Booking status updated to ${newStatus}`);
      onRefresh();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const formattedDate = new Date(booking.createdAt).toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-2xl animate-fade-up">
      <div className="relative w-full max-w-2xl rounded-3xl glass-card border border-cyan-500/40 p-6 shadow-2xl shadow-cyan-950/80 hud-box max-h-[90vh] overflow-y-auto">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800/90 pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-cyan-500/20 border border-cyan-500/50 flex items-center justify-center text-cyan-400 font-mono font-bold text-sm shadow-lg shadow-cyan-500/20">
              IM
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-black text-slate-100 tracking-tight font-mono">
                  {booking.bookingCode}
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-400 font-bold">
                  TELEMETRY INSPECT
                </span>
              </div>
              <p className="text-xs text-slate-400">Recorded: {formattedDate}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors border border-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body Grid */}
        <div className="space-y-6">
          
          {/* Status Progression Bar */}
          <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-300">
              <span className="flex items-center gap-1.5 text-cyan-400">
                <Activity className="h-4 w-4 animate-pulse" /> DISPATCH PROGRESSION
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] ${
                isCancelled ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              }`}>
                CURRENT: {booking.status}
              </span>
            </div>

            {isCancelled ? (
              <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs font-mono flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                <span>This dispatch booking was cancelled. No active mechanic assigned.</span>
              </div>
            ) : (
              <div className="grid grid-cols-5 gap-1.5 pt-2">
                {STATUS_STEPS.map((step, idx) => {
                  const isDone = currentStepIdx >= idx;
                  const isCurrent = currentStepIdx === idx;
                  return (
                    <div key={step} className="flex flex-col items-center gap-1.5 text-center">
                      <div className={`h-2 w-full rounded-full transition-all duration-500 ${
                        isDone
                          ? 'bg-gradient-to-r from-cyan-500 to-purple-500 shadow-md shadow-cyan-500/50'
                          : 'bg-slate-900 border border-slate-800'
                      }`} />
                      <span className={`text-[9px] font-mono font-bold uppercase transition-colors ${
                        isCurrent ? 'text-cyan-300 font-extrabold scale-105' : isDone ? 'text-slate-300' : 'text-slate-600'
                      }`}>
                        {step.replace('_', ' ')}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 2-Column Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Customer Details Card */}
            <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800/90 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-cyan-400 border-b border-slate-800/80 pb-2">
                <User className="h-4 w-4" />
                <span>CUSTOMER PROFILE</span>
              </div>

              <div className="flex items-center gap-3">
                <img
                  src={booking.customer?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${booking.customer?.name}`}
                  alt={booking.customer?.name}
                  className="h-12 w-12 rounded-2xl object-cover border border-cyan-500/40 shadow-md"
                />
                <div>
                  <h4 className="font-extrabold text-slate-100 text-sm">{booking.customer?.name || 'Valued Customer'}</h4>
                  <p className="text-xs text-slate-400 font-mono flex items-center gap-1 mt-0.5">
                    <Mail className="h-3 w-3 text-cyan-400" /> {booking.customer?.email}
                  </p>
                  <p className="text-xs text-slate-400 font-mono flex items-center gap-1 mt-0.5">
                    <Phone className="h-3 w-3 text-emerald-400" /> {booking.customer?.phone}
                  </p>
                </div>
              </div>
            </div>

            {/* Vehicle Specs Card */}
            <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800/90 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-cyan-400 border-b border-slate-800/80 pb-2">
                <Car className="h-4 w-4" />
                <span>VEHICLE SPECS</span>
              </div>

              <div className="space-y-1.5 text-xs text-slate-300">
                <div className="flex justify-between">
                  <span className="text-slate-400">Make & Model:</span>
                  <span className="font-bold text-slate-100">{booking.vehicleMake} {booking.vehicleModel}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Model Year:</span>
                  <span className="font-mono text-cyan-300">{booking.vehicleYear}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Plate Registration:</span>
                  <span className="font-mono text-purple-300 font-bold bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                    {booking.vehicleRegNo}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Service & Mechanic Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Service Item */}
            <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800/90 space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-pink-400 border-b border-slate-800/80 pb-2">
                <Wrench className="h-4 w-4" />
                <span>SERVICE SCOPE</span>
              </div>

              <h4 className="font-extrabold text-slate-100 text-sm">{booking.service?.name || 'General Repair & Diagnostic'}</h4>
              <p className="text-xs text-slate-400">{booking.service?.category} Category Dispatch</p>
              <div className="pt-2 flex justify-between items-center border-t border-slate-800/60">
                <span className="text-xs text-slate-400">Billed Total:</span>
                <span className="text-lg font-black font-mono text-cyan-300">${booking.amount.toFixed(2)}</span>
              </div>
            </div>

            {/* Assigned Mechanic Unit */}
            <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800/90 space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-amber-400 border-b border-slate-800/80 pb-2">
                <ShieldCheck className="h-4 w-4" />
                <span>ASSIGNED MECHANIC UNIT</span>
              </div>

              {booking.mechanic ? (
                <div className="flex items-center gap-3 pt-1">
                  <img
                    src={booking.mechanic.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${booking.mechanic.name}`}
                    alt={booking.mechanic.name}
                    className="h-10 w-10 rounded-xl object-cover border border-amber-500/40"
                  />
                  <div>
                    <h5 className="font-extrabold text-slate-100 text-xs">{booking.mechanic.name}</h5>
                    <p className="text-[10px] text-amber-400 font-mono font-bold flex items-center gap-1">
                      <Star className="h-3 w-3 fill-amber-400" /> ★ {booking.mechanic.rating} Rating
                    </p>
                    <p className="text-[10px] text-slate-400 font-mono">📱 {booking.mechanic.phone}</p>
                  </div>
                </div>
              ) : (
                <div className="py-3 text-center text-xs font-mono text-slate-500 italic">
                  No mechanic currently dispatched to this booking.
                </div>
              )}
            </div>
          </div>

          {/* Quick Action Selector */}
          <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-slate-300">UPDATE TELEMETRY STATUS:</span>
            <select
              value={booking.status}
              onChange={(e) => handleStatusUpdate(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-cyan-300 text-xs font-mono font-bold rounded-xl px-3 py-2 focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              <option value="PENDING">Set Pending</option>
              <option value="ASSIGNED">Set Assigned</option>
              <option value="ON_THE_WAY">Set On The Way</option>
              <option value="IN_PROGRESS">Set In Progress</option>
              <option value="COMPLETED">Set Completed</option>
              <option value="CANCELLED">Set Cancelled</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
