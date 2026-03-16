"use client";

import { Settings, CalendarDays, LayoutTemplate, Trash2, AlertTriangle, CheckCircle2 } from "lucide-react";
import { useState, useEffect } from "react";

export default function SettingsPage() {
  const [isMondayFirst, setIsMondayFirst] = useState(false);
  const [isCompact, setIsCompact] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error' | null, message: string }>({ type: null, message: '' });

  useEffect(() => {
    // Load config on mount
    const savedMonday = localStorage.getItem("habit-tracker-monday-first");
    const savedCompact = localStorage.getItem("habit-tracker-compact-mode");
    
    if (savedMonday) setIsMondayFirst(savedMonday === "true");
    if (savedCompact) setIsCompact(savedCompact === "true");
  }, []);

  const toggleMonday = () => {
    const newValue = !isMondayFirst;
    setIsMondayFirst(newValue);
    localStorage.setItem("habit-tracker-monday-first", String(newValue));
  };

  const toggleCompact = () => {
    const newValue = !isCompact;
    setIsCompact(newValue);
    localStorage.setItem("habit-tracker-compact-mode", String(newValue));
  };

  const clearAllData = () => {
    if (window.confirm("Are you absolutely sure? This will delete all your habits and history. This action cannot be undone.")) {
      localStorage.removeItem("habit-tracker-data");
      setStatus({ type: 'success', message: 'ALL_DATA_PURGED_SUCCESSFULLY' });
      setTimeout(() => setStatus({ type: null, message: '' }), 3000);
    }
  };

  return (
    <main className="relative flex-1 overflow-y-auto px-4 py-8 sm:px-12 sm:py-12 pb-24 sm:pb-12 h-screen">
      <div className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-[500px] w-full max-w-4xl rounded-full bg-cyan-500/5 blur-[120px]" />
      
      <div className="mx-auto w-full max-w-5xl relative z-10">
        <header className="mb-10">
          <h1 className="flex items-center gap-3 text-3xl font-extrabold tracking-tight text-slate-100 sm:text-4xl">
            <span className="text-cyan-500"><Settings className="h-8 w-8" /></span>
            System.Config
          </h1>
          <p className="mt-2 font-mono text-xs uppercase tracking-widest text-slate-500">
            GLOBAL_PREFERENCES
          </p>
        </header>

        {/* Status Alert */}
        {status.type && (
          <div className={`mb-6 flex items-center gap-3 rounded-lg border p-4 ${
            status.type === 'success' 
              ? 'border-cyan-500/30 bg-cyan-500/10 text-cyan-400' 
              : 'border-red-500/30 bg-red-500/10 text-red-400'
          }`}>
            {status.type === 'success' ? <CheckCircle2 className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
            <span className="font-mono text-sm">{status.message}</span>
          </div>
        )}

        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between rounded-2xl border border-slate-800/60 bg-slate-900/40 p-6 backdrop-blur-sm transition-colors hover:border-cyan-500/20">
            <div className="flex items-center gap-4 cursor-pointer" onClick={toggleMonday}>
              <div className="rounded-lg bg-slate-800 p-2 text-slate-400">
                <CalendarDays className={`h-5 w-5 ${isMondayFirst ? 'text-cyan-400' : ''}`} />
              </div>
              <div>
                <h3 className="font-mono text-sm text-slate-200">START_WEEK_ON_MONDAY</h3>
                <p className="text-xs text-slate-500">Configure calendars to start on Monday instead of Sunday.</p>
              </div>
            </div>
            <button 
              onClick={toggleMonday}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500/50 ${isMondayFirst ? 'bg-cyan-600' : 'bg-slate-700'}`}
            >
              <span className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${isMondayFirst ? 'translate-x-6' : 'translate-x-1 bg-slate-400'}`} />
            </button>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-slate-800/60 bg-slate-900/40 p-6 backdrop-blur-sm transition-colors hover:border-cyan-500/20">
            <div className="flex items-center gap-4 cursor-pointer" onClick={toggleCompact}>
              <div className="rounded-lg bg-slate-800 p-2 text-slate-400">
                <LayoutTemplate className={`h-5 w-5 ${isCompact ? 'text-cyan-400' : ''}`} />
              </div>
              <div>
                <h3 className="font-mono text-sm text-slate-200">COMPACT_DASHBOARD</h3>
                <p className="text-xs text-slate-500">Enable dense UI mode to fit more habits on the screen.</p>
              </div>
            </div>
            <button 
              onClick={toggleCompact}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500/50 ${isCompact ? 'bg-cyan-600' : 'bg-slate-700'}`}
            >
              <span className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${isCompact ? 'translate-x-6' : 'translate-x-1 bg-slate-400'}`} />
            </button>
          </div>

          <div className="mt-8 border-t border-slate-800/60 pt-8 flex items-center justify-between rounded-2xl border-x border-b border-red-900/20 bg-red-950/10 p-6 backdrop-blur-sm">
            <div className="flex items-center gap-4">
              <div className="rounded-lg bg-red-900/20 p-2 text-red-500">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-mono text-sm text-red-400">DANGER_ZONE</h3>
                <p className="text-xs text-slate-500">Permanently delete all your routines and analytical data.</p>
              </div>
            </div>
            <button 
              onClick={clearAllData}
              className="flex items-center gap-2 rounded-lg bg-red-500/10 px-4 py-2 text-sm font-medium text-red-500 transition-colors hover:bg-red-500/20 focus:outline-none focus:ring-2 focus:ring-red-500/50"
            >
              <Trash2 className="h-4 w-4" />
              <span className="hidden sm:inline">Obliterate Data</span>
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
