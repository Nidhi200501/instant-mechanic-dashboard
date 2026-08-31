'use client';

import React, { useState, useEffect } from 'react';
import { ArrowUp, Zap, ShieldAlert, Sparkles, X, CheckCircle2, Navigation, Radio, Activity, Gauge } from 'lucide-react';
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
  const [scrollSpeed, setScrollSpeed] = useState(0);
  const [scrollDirection, setScrollDirection] = useState<'up' | 'down'>('down');
  const [showTopBtn, setShowTopBtn] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeSectionTag, setActiveSectionTag] = useState('OVERVIEW');
  const [dispatchStatus, setDispatchStatus] = useState<'idle' | 'dispatching' | 'success'>('idle');

  useEffect(() => {
    let lastScrollTop = 0;
    let lastTimestamp = Date.now();
    let speedTimeout: NodeJS.Timeout;

    const mainElement = document.querySelector('main')?.parentElement || document.documentElement;

    const handleScroll = () => {
      const scrollTop = mainElement.scrollTop || window.scrollY;
      const scrollHeight = (mainElement.scrollHeight || document.documentElement.scrollHeight) - (mainElement.clientHeight || window.innerHeight);
      
      const now = Date.now();
      const timeDelta = Math.max(1, now - lastTimestamp);
      const scrollDelta = Math.abs(scrollTop - lastScrollTop);
      
      // Calculate real-time scroll velocity px/ms
      const calculatedSpeed = Math.min(100, Math.round((scrollDelta / timeDelta) * 50));
      setScrollSpeed(calculatedSpeed);

      if (scrollTop > lastScrollTop) {
        setScrollDirection('down');
      } else {
        setScrollDirection('up');
      }

      lastScrollTop = scrollTop;
      lastTimestamp = now;

      clearTimeout(speedTimeout);
      speedTimeout = setTimeout(() => {
        setScrollSpeed(0);
      }, 150);

      if (scrollHeight > 0) {
        const progress = Math.min(100, Math.max(0, (scrollTop / scrollHeight) * 100));
        setScrollProgress(progress);

        if (progress > 12) {
          setShowTopBtn(true);
        } else {
          setShowTopBtn(false);
        }

        // Dynamic Section Tagging
        if (progress < 25) {
          setActiveSectionTag('SYS TELEMETRY');
        } else if (progress < 55) {
          setActiveSectionTag('REVENUE ANALYTICS');
        } else if (progress < 85) {
          setActiveSectionTag('FLEET MECHANICS');
        } else {
          setActiveSectionTag('BOOKINGS MATRIX');
        }
      }
    };

    mainElement.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      mainElement.removeEventListener('scroll', handleScroll);
      window.removeEventListener('scroll', handleScroll);
      clearTimeout(speedTimeout);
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
      toast.success('⚡ Priority Dispatch Locked', {
        description: 'Nearest active unit (Mech #104 - Alex Vance) assigned via live GPS socket telemetry.',
      });
      setTimeout(() => {
        setIsModalOpen(false);
        setDispatchStatus('idle');
      }, 1600);
    }, 1800);
  };

  // SVG Circular Math for dynamic ring progress
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (scrollProgress / 100) * circumference;

  return (
    <>
      {/* Floating Bespoke HUD Control Dock */}
      <aside 
        aria-label="Quick Controls" 
        className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3 pointer-events-auto"
      >
        {/* Dynamic Velocity & Section Telemetry Pill */}
        <div 
          className={`hidden sm:flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-slate-950/95 border border-cyan-500/40 text-[10px] font-mono text-cyan-300 shadow-2xl backdrop-blur-xl transition-all duration-300 ${
            scrollSpeed > 20 ? 'scale-105 border-cyan-400 shadow-cyan-500/30' : ''
          }`}
        >
          <div className="flex items-center gap-1.5 text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
            <span className="font-bold text-slate-100 font-mono">{Math.round(scrollProgress)}%</span>
          </div>

          <span className="text-slate-700">|</span>

          {/* Velocity Meter */}
          <div className="flex items-center gap-1 text-slate-400">
            <Gauge className="h-3 w-3 text-cyan-400" />
            <span className="text-cyan-300 font-bold">{scrollSpeed} px/s</span>
          </div>

          <span className="text-slate-700">|</span>

          <span className="tracking-widest uppercase font-bold text-cyan-400">{activeSectionTag}</span>
        </div>

        <div className="flex items-center gap-3">
          {/* Emergency Dispatch Button with Scroll Effect Glow Trail */}
          <button
            onClick={() => setIsModalOpen(true)}
            className={`btn-scroll-effect group relative flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-gradient-to-r from-rose-600 via-pink-600 to-purple-600 text-white font-bold text-xs shadow-2xl border border-rose-400/50 transition-all duration-300 ${
              scrollDirection === 'down' && scrollSpeed > 15 ? 'translate-y-0.5 scale-[1.03]' : ''
            }`}
            style={{
              boxShadow: scrollProgress > 25
                ? '0 0 30px 6px rgba(244, 63, 94, 0.5), 0 0 50px 12px rgba(168, 85, 247, 0.3)'
                : '0 10px 25px -5px rgba(244, 63, 94, 0.4)',
            }}
          >
            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            <ShieldAlert className="h-4 w-4 text-white animate-bounce" />
            <span className="tracking-wide hidden sm:inline">EMERGENCY DISPATCH</span>
            <span className="tracking-wide sm:hidden">DISPATCH</span>
          </button>

          {/* Scroll-Effect Button with Dynamic SVG Velocity Ring */}
          <button
            onClick={scrollToTop}
            aria-label="Scroll to top"
            className={`btn-scroll-effect relative flex items-center justify-center h-14 w-14 rounded-2xl bg-slate-950/95 border border-cyan-500/50 backdrop-blur-2xl text-cyan-400 transition-all duration-300 shadow-2xl ${
              showTopBtn ? 'opacity-100 translate-y-0 scale-100' : 'opacity-80 translate-y-1 scale-95'
            } scroll-btn-glow group`}
            style={{
              transform: `scale(${1 + Math.min(scrollSpeed / 200, 0.15)})`,
            }}
          >
            {/* SVG Dynamic Progress Ring */}
            <svg className="absolute inset-0 h-full w-full -rotate-90 p-0.5 pointer-events-none">
              <circle
                cx="27"
                cy="27"
                r={radius}
                className="text-slate-800/80"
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

            {/* Dynamic Direction Arrow */}
            <ArrowUp 
              className={`h-5 w-5 text-cyan-300 transition-transform duration-300 ${
                scrollDirection === 'down' ? 'group-hover:translate-y-1' : 'group-hover:-translate-y-1'
              }`} 
            />
          </button>
        </div>
      </aside>

      {/* Cyber Emergency Dispatch Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-2xl animate-fade-up">
          <div className="relative w-full max-w-md rounded-3xl glass-card border border-rose-500/50 p-6 shadow-2xl shadow-rose-950/70 hud-box">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800/90 pb-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-rose-500/20 border border-rose-500/50 flex items-center justify-center text-rose-400 shadow-lg shadow-rose-500/20">
                  <Radio className="h-5 w-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-100 tracking-tight">
                    Priority Fleet Dispatch
                  </h3>
                  <p className="text-xs text-rose-400 font-mono flex items-center gap-1">
                    <Activity className="h-3 w-3 animate-spin text-rose-400" /> LIVE GPS SOCKET MATRIX
                  </p>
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
              <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-slate-800 text-xs text-slate-300 space-y-2">
                <div className="flex items-center justify-between text-slate-400">
                  <span>Incident Sector:</span>
                  <span className="font-mono text-cyan-300 font-bold">Sector 7 (Downtown Highway)</span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>Mechanic Fleet Proximity:</span>
                  <span className="font-mono text-emerald-400 font-bold">3 Available (Closest ~ 1.8km)</span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>Priority Tier:</span>
                  <span className="font-bold text-rose-400 uppercase tracking-wide">Emergency Breakdown</span>
                </div>
              </div>

              {dispatchStatus === 'idle' && (
                <div className="space-y-3">
                  <label className="block text-xs font-semibold text-slate-400">Select Incident Issue Code</label>
                  <select className="w-full bg-slate-900 border border-slate-700/80 rounded-xl p-2.5 text-xs text-slate-200 focus:border-cyan-500 outline-none">
                    <option>EV Battery Thermal Shutdown / Jumpstart</option>
                    <option>Engine Breakdown / Flat Tow Request</option>
                    <option>High Speed Tire Blowout Replacement</option>
                    <option>Brake Hydraulics Emergency Audit</option>
                  </select>

                  <button
                    onClick={handleSimulateDispatch}
                    className="btn-scroll-effect w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-rose-600 via-pink-600 to-purple-600 text-white font-bold text-xs shadow-xl border border-rose-400/40 flex items-center justify-center gap-2"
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
                  <p className="text-xs font-bold text-slate-200 tracking-wide">ROUTING OPTIMAL MECHANIC...</p>
                  <p className="text-[10px] text-slate-400 font-mono">Routing through Socket.io Telemetry Broker</p>
                </div>
              )}

              {dispatchStatus === 'success' && (
                <div className="py-6 flex flex-col items-center justify-center text-center space-y-2">
                  <CheckCircle2 className="h-12 w-12 text-emerald-400 animate-bounce" />
                  <p className="text-sm font-extrabold text-emerald-300">DISPATCH CONFIRMED!</p>
                  <p className="text-xs text-slate-400">Mechanic #104 (Alex Vance) en route. ETA 4 mins.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

