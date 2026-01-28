
import React from 'react';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col selection:bg-cyan-500/30">
      <header className="border-b border-white/5 sticky top-0 z-20 glass-panel">
        <div className="max-w-5xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-emerald-400 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(34,211,238,0.3)]">
              <svg className="w-6 h-6 text-slate-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <span className="font-bold text-xl tracking-tight text-white block leading-none heading-font uppercase">AI-Care</span>
              <span className="text-[10px] text-cyan-400 font-bold tracking-[0.2em] uppercase mt-1 block">Diagnostic Intelligence</span>
            </div>
          </div>
          <nav className="hidden md:flex gap-8 text-[11px] font-bold uppercase tracking-widest text-slate-400">
            <span className="text-cyan-400 cursor-default border-b-2 border-cyan-400 pb-1">Triage</span>
            <span className="hover:text-white cursor-pointer transition-colors pb-1 border-b-2 border-transparent">Analytics</span>
            <span className="hover:text-white cursor-pointer transition-colors pb-1 border-b-2 border-transparent">Protocol</span>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-12 stagger-in">
        {children}
      </main>

      <footer className="border-t border-white/5 py-10 mt-12 bg-black/20">
        <div className="max-w-5xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-center md:text-left">
            <p className="text-xs text-slate-500 font-medium">
              &copy; 2024 AI-CARE PROJECT | GLOBAL HEALTH EQUITY INITIATIVE
            </p>
            <p className="text-[10px] text-slate-600 mt-1 uppercase tracking-widest font-bold">
              AI Impact Summit 2026 Prototype
            </p>
          </div>
          <div className="flex gap-4">
             <div className="px-3 py-1 rounded bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-bold text-emerald-400 uppercase tracking-tighter">
               Latency: 142ms
             </div>
             <div className="px-3 py-1 rounded bg-cyan-500/10 border border-cyan-500/20 text-[9px] font-bold text-cyan-400 uppercase tracking-tighter">
               Model: 3.1-FL-PR
             </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
