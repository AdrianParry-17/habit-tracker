"use client";

import { Activity, Database, Download, Upload, CheckCircle2, AlertTriangle, HardDrive } from "lucide-react";
import { useRef, useState, useEffect } from "react";

export default function DataPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<{ type: 'success' | 'error' | null, message: string }>({ type: null, message: '' });
  const [dataSize, setDataSize] = useState<string>("0.00 KB");

  // Calculate local storage size
  useEffect(() => {
    const data = localStorage.getItem("habit-tracker-data");
    if (data) {
      const sizeBytes = new Blob([data]).size;
      setDataSize((sizeBytes / 1024).toFixed(2) + " KB");
    }
  }, [status]); // re-calculate when status changes (after import)

  const handleExport = () => {
    try {
      const data = localStorage.getItem("habit-tracker-data");
      if (!data) throw new Error("No payload found to export.");
      
      const blob = new Blob([data], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `system.habits.export_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setStatus({ type: 'success', message: 'PAYLOAD_EXPORTED_SUCCESSFULLY' });
    } catch (e: any) {
      setStatus({ type: 'error', message: e.message || 'EXPORT_FAILED' });
    }
    
    // Clear status after 3s
    setTimeout(() => setStatus({ type: null, message: '' }), 3000);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content);
        
        // Basic validation
        if (!Array.isArray(parsed)) {
          throw new Error("Invalid payload mapping. Must be an array of routines.");
        }
        
        localStorage.setItem("habit-tracker-data", JSON.stringify(parsed));
        
        setStatus({ type: 'success', message: 'DATA_OVERRIDE_SUCCESSFUL' });
      } catch (err: any) {
        setStatus({ type: 'error', message: err.message || 'IMPORT_PARSE_FAILED' });
      }
      
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      
      // Clear status after 3s
      setTimeout(() => setStatus({ type: null, message: '' }), 3000);
    };
    reader.readAsText(file);
  };

  return (
    <main className="relative flex-1 overflow-y-auto px-4 py-8 sm:px-12 sm:py-12 pb-24 sm:pb-12 h-screen">
      <div className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-[500px] w-full max-w-4xl rounded-full bg-cyan-500/5 blur-[120px]" />
      
      <div className="mx-auto w-full max-w-5xl relative z-10">
        <header className="mb-10">
          <h1 className="flex items-center gap-3 text-3xl font-extrabold tracking-tight text-slate-100 sm:text-4xl">
            <span className="text-cyan-500"><Activity className="h-8 w-8" /></span>
            System.Data
          </h1>
          <p className="mt-2 font-mono text-xs uppercase tracking-widest text-slate-500">
            RAW_DATA_MANAGEMENT
          </p>
        </header>

        <div className="rounded-2xl border border-slate-800/60 bg-slate-900/40 p-8 backdrop-blur-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-cyan-500/10 p-3">
                <Database className="h-6 w-6 text-cyan-400" />
              </div>
              <div>
                <h2 className="font-mono text-lg text-slate-200">LOCAL_STORAGE_BANK</h2>
                <p className="text-sm text-slate-500">Manage your encrypted on-device telemetry.</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2 rounded-lg bg-slate-950/50 px-4 py-2 border border-slate-800">
              <HardDrive className="h-4 w-4 text-slate-500" />
              <span className="font-mono text-xs text-slate-400">VOL_SIZE:</span>
              <span className="font-mono text-sm text-cyan-400">{dataSize}</span>
            </div>
          </div>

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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button 
              onClick={handleExport}
              className="group flex items-center justify-between rounded-xl border border-slate-700 bg-slate-800/50 p-4 transition-colors hover:border-cyan-500/50 hover:bg-cyan-950/30 text-left outline-none focus:ring-2 focus:ring-cyan-500/50"
            >
              <div className="flex flex-col items-start gap-1">
                <span className="font-mono text-sm text-slate-300 group-hover:text-cyan-400">EXPORT_JSON</span>
                <span className="text-xs text-slate-500">Download routine payload</span>
              </div>
              <Download className="h-5 w-5 text-slate-600 group-hover:text-cyan-500 transition-transform group-hover:-translate-y-1" />
            </button>

            <button 
              onClick={() => fileInputRef.current?.click()}
              className="group flex items-center justify-between rounded-xl border border-slate-700 bg-slate-800/50 p-4 transition-colors hover:border-cyan-500/50 hover:bg-cyan-950/30 text-left outline-none focus:ring-2 focus:ring-cyan-500/50"
            >
              <div className="flex flex-col items-start gap-1">
                <span className="font-mono text-sm text-slate-300 group-hover:text-cyan-400">IMPORT_JSON</span>
                <span className="text-xs text-slate-500">Override from backup</span>
              </div>
              <Upload className="h-5 w-5 text-slate-600 group-hover:text-cyan-500 transition-transform group-hover:-translate-y-1" />
              
              <input 
                type="file" 
                accept=".json"
                ref={fileInputRef}
                onChange={handleImport}
                className="hidden" 
              />
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
