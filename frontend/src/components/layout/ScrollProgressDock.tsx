'use client';

import React, { useState, useEffect } from 'react';
import { ArrowUp, Zap, ShieldAlert, Sparkles, X, CheckCircle2, Navigation, Radio } from 'lucide-react';
import { toast } from 'sonner';

interface ScrollProgressDockProps {
  onTriggerSimulator?: () => void;
  isSimulatorActive?: boolean;
}

export default function ScrollProgressDock({
  onTriggerSimulator,
  isSimulatorActive = false,
}: ScrollProgressDockProps) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showTopBtn, setShowTopBtn] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeSectionTag, setActiveSectionTag] = useState('OVERVIEW');
  const [dispatchStatus, setDispatchStatus] = useState<'idle' | 'dispatching' | 'success'>('idle');

  useEffect(() => {
    // Target main scrollable container or window
    const mainElement = document.querySelector('main')?.parentElement || document.documentElement;

    const handleScroll = () => {
      const scrollTop = mainElement.scrollTop || window.scrollY;
      const scrollHeight = (mainElement.scrollHeight || document.documentElement.scrollHeight) - (mainElement.clientHeight || window.innerHeight);
      
      if (scrollHeight > 0) {
        const progress = Math.min(100, Math.max(0, (scrollTop / scrollHeight) * 100));
        setScrollProgress(progress);

        if (progress > 15) {
          setShowTopBtn(true);
        } else {
          setShowTopBtn(false);
        }

        // Section recognition based on scroll percentage
        if (progress < 25) {
          setActiveSectionTag('SYS OVERVIEW');
        } else if (progress < 55) {
          setActiveSectionTag('LIVE METRICS');
        } else if (progress < 85) {
          setActiveSectionTag('FLEET GRID');
        } else {
          setActiveSectionTag('BOOKINGS MATRIX');
        }
      }
    };

    mainElement.addEventListener('scroll', handleScroll);
    window.addEventListener('scroll', handleScroll);
    return () => {
      mainElement.removeEventListener('scroll', handleScroll);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const scrollToTop = () => {
    const mainElement = document.querySelector('main')?.parentElement || window;
    mainElement.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const handleSimulateDispatch = () => {
    setDispatchStatus('dispatching');
    setTimeout(() => {
      setDispatchStatus('success');
      toast.success('⚡ Priority Mechanic Dispatched', {
        description: 'Nearest active unit (Mech #104 - Alex Vance) assigned via GPS telemetry.',
      });
      setTimeout(() => {
        setIsModalOpen(false);
        setDispatchStatus('idle');
      }, 1500);
    }, 1800);
  };

  // Circular SVG Math
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (scrollProgress / 100) * circumference;

  return (
    <>
      {/* Floating HUD Scroll Control Dock */}
      <aside aria-label="Quick Controls" className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3 pointer-events-auto">
        
        {/* Section Awareness Telemetry Badge */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-950/90 border border-cyan-500/40 text-[10px] font-mono text-cyan-300 shadow-xl backdrop-blur-md transition-all duration-300">
          <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
          <span className="font-bold text-slate-100">{Math.round(scrollProgress)}%</span>
          <span className="text-slate-500">|</span>
          <span className="tracking-widest uppercase">{activeSectionTag}</span>
        </div>

        <div className="flex items-center gap-3">
          {/* Emergency Quick Action Button with Dynamic Scroll Velocity Aura */}
          <button
            onClick={() => setIsModalOpen(true)}
            className="group relative flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-gradient-to-r from-red-600 via-rose-600 to-pink-600 text-white font-bold text-xs shadow-2xl shadow-rose-600/40 border border-rose-400/40 hover:scale-105 active:scale-95 transition-all duration-300 overflow-hidden shimmer-button"
            style={{
              boxShadow: scrollProgress > 30 
                ? '0 0 25px 4px rgba(244, 63, 94, 0.5), 0 0 40px 10px rgba(99, 102, 241, 0.2)' 
                : '0 10px 25px -5px rgba(244, 63, 94, 0.4)',
            }}
          >
            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            <ShieldAlert className="h-4 w-4 text-white animate-bounce" />
            <span className="tracking-wide hidden sm:inline">EMERGENCY DISPATCH</span>
            <span className="tracking-wide sm:hidden">DISPATCH</span>
          </button>

          {/* Interactive Scroll-Progress SVG Button (Scroll to Top) */}
          <button
            onClick={scrollToTop}
            aria-label="Scroll to top"
            className={`relative flex items-center justify-center h-14 w-14 rounded-2xl bg-slate-950/90 border border-cyan-500/50 backdrop-blur-xl text-cyan-400 transition-all duration-500 shadow-2xl ${
              showTopBtn ? 'opacity-100 translate-y-0 scale-100' : 'opacity-80 translate-y-1 scale-95'
            } scroll-btn-glow group`}
          >
            {/* SVG Dynamic Progress Ring */}
            <svg className="absolute inset-0 h-full w-full -rotate-90 p-0.5 pointer-events-none">
              <circle
                cx="27"
                cy="27"
                r={radius}
                className="text-slate-800"
                strokeWidth="3"
                stroke="currentColor"
                fill="transparent"
              />
              <circle
                cx="27"
                cy="27"
                r={radius}
                className="text-cyan-400 transition-all duration-150 ease-out"
                strokeWidth="3.5"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                stroke="currentColor"
                fill="transparent"
              />
            </svg>

            {/* Inner Arrow Icon */}
            <ArrowUp className="h-5 w-5 text-cyan-300 group-hover:-translate-y-1 transition-transform duration-300" />
          </button>
        </div>
      </aside>

      {/* Cyber Dispatch Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xl animate-fade-up">
          <div className="relative w-full max-w-md rounded-3xl glass-card border border-rose-500/40 p-6 shadow-2xl shadow-rose-950/60 hud-box">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
                  <Radio className="h-5 w-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-100 tracking-tight">
                    Instant Fleet Dispatch
                  </h3>
                  <p className="text-xs text-rose-400 font-mono">LIVE GPS MATRIX FEED</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs text-slate-300 space-y-2">
                <div className="flex items-center justify-between text-slate-400">
                  <span>Incident Location:</span>
                  <span className="font-mono text-cyan-300">Sector 7 (Downtown Highway)</span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>Mechanic Proximity:</span>
                  <span className="font-mono text-emerald-400">3 Available (Closest ~ 1.8km)</span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>Priority Tier:</span>
                  <span className="font-bold text-rose-400 uppercase">Emergency Breakdown</span>
                </div>
              </div>

              {dispatchStatus === 'idle' && (
                <div className="space-y-3">
                  <label className="block text-xs font-semibold text-slate-400">Select Issue Code</label>
                  <select className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-slate-200 focus:border-cyan-500 outline-none">
                    <option>EV Battery Thermal Shutdown / Jumpstart</option>
                    <option>Engine Breakdown / Flat Tow Request</option>
                    <option>High Speed Tire Blowout Replacement</option>
                    <option>Brake Hydraulics Emergency Audit</option>
                  </select>

                  <button
                    onClick={handleSimulateDispatch}
                    className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 text-white font-bold text-xs shadow-lg shadow-rose-600/30 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                  >
                    <Zap className="h-4 w-4 fill-white" />
                    CONFIRM EMERGENCY DISPATCH NOW
                  </button>
                </div>
              )}

              {dispatchStatus === 'dispatching' && (
                <div className="py-8 flex flex-col items-center justify-center text-center space-y-3">
                  <div className="relative h-14 w-14 flex items-center justify-center">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                    <Navigation className="h-7 w-7 text-rose-400 animate-spin" />
                  </div>
                  <p className="text-xs font-bold text-slate-200">LOCATING OPTIMAL MECHANIC...</p>
                  <p className="text-[10px] text-slate-500 font-mono">Routing through Socket.io Live Broker</p>
                </div>
              )}

              {dispatchStatus === 'success' && (
                <div className="py-6 flex flex-col items-center justify-center text-center space-y-2">
                  <CheckCircle2 className="h-12 w-12 text-emerald-400 animate-bounce" />
                  <p className="text-sm font-extrabold text-emerald-300">DISPATCH CONFIRMED!</p>
                  <p className="text-xs text-slate-400">Mechanic #104 on route. ETA 4 mins.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
