
import React from 'react';
import { AssessmentResult, RiskLevel } from '../types';

interface ResultViewProps {
  result: AssessmentResult;
  onReset: () => void;
  onRequestConsultation: () => void;
}

export const ResultView: React.FC<ResultViewProps> = ({ result, onReset, onRequestConsultation }) => {
  const getRiskColor = (level: RiskLevel) => {
    switch (level) {
      case 'High': return 'from-red-500 to-orange-600';
      case 'Medium': return 'from-amber-400 to-orange-500';
      case 'Low': return 'from-emerald-400 to-cyan-500';
      default: return 'from-slate-400 to-slate-500';
    }
  };

  const getRiskShadow = (level: RiskLevel) => {
    switch (level) {
      case 'High': return 'shadow-red-500/20';
      case 'Medium': return 'shadow-amber-500/20';
      case 'Low': return 'shadow-emerald-500/20';
      default: return '';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className={`p-10 rounded-3xl glass-panel border border-white/10 flex flex-col items-center text-center shadow-2xl ${getRiskShadow(result.riskLevel)}`}>
        <div className="relative mb-6">
            <div className={`w-32 h-32 rounded-full border-4 border-white/5 flex items-center justify-center bg-gradient-to-br ${getRiskColor(result.riskLevel)} p-1`}>
                <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center">
                    <span className="text-3xl font-black text-white">{result.riskLevel[0]}</span>
                </div>
            </div>
            <div className={`absolute -inset-4 bg-gradient-to-br ${getRiskColor(result.riskLevel)} rounded-full opacity-10 blur-xl animate-pulse`}></div>
        </div>
        
        <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-1">Risk Evaluation</h3>
        <p className={`text-5xl font-black uppercase tracking-tighter bg-gradient-to-r ${getRiskColor(result.riskLevel)} bg-clip-text text-transparent mb-4 heading-font`}>
          {result.riskLevel} Risk
        </p>
        <p className="max-w-md text-slate-400 text-sm leading-relaxed">
          {result.summary}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 glass-panel p-8 rounded-3xl space-y-6">
            <h4 className="text-xs font-black uppercase tracking-widest text-cyan-400 flex items-center gap-2">
              <span className="w-2 h-2 bg-cyan-400 rounded-full animate-ping"></span>
              Protocol Recommendations
            </h4>
            <div className="space-y-4">
                {result.recommendations.map((rec, i) => (
                <div key={i} className="flex gap-4 items-start p-4 bg-white/5 rounded-2xl border border-white/5">
                    <div className="w-6 h-6 rounded-lg bg-cyan-500/10 flex items-center justify-center shrink-0 border border-cyan-500/20 text-cyan-400 text-[10px] font-bold">
                        {i + 1}
                    </div>
                    <p className="text-slate-300 text-sm font-medium">{rec}</p>
                </div>
                ))}
            </div>
        </div>

        <div className="glass-panel p-8 rounded-3xl bg-emerald-500/[0.03] border-emerald-500/10 flex flex-col justify-between">
            <div>
              <h4 className="text-xs font-black uppercase tracking-widest text-emerald-400 mb-4">Final Directive</h4>
              <p className="text-xl font-bold text-white leading-tight mb-2">
                {result.suggestedAction}
              </p>
            </div>
            <div className="pt-8">
              <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                <div className="w-2/3 h-full bg-emerald-500 animate-[loading_2s_ease-in-out_infinite]"></div>
              </div>
              <p className="text-[9px] text-slate-500 uppercase tracking-widest font-bold mt-3">Ready for dispatch</p>
            </div>
        </div>
      </div>

      <div className="bg-red-500/5 p-6 rounded-2xl border border-red-500/10 flex items-start gap-4">
        <div className="p-2 bg-red-500/10 rounded-lg shrink-0">
            <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
        </div>
        <p className="text-[11px] text-red-400 font-bold uppercase tracking-wider leading-relaxed opacity-80">
          <span className="block mb-1 underline">LEGAL PROTOCOL:</span>
          {result.disclaimer}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {(result.riskLevel === 'High' || result.riskLevel === 'Medium') && (
          <button
            onClick={onRequestConsultation}
            className="py-5 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl transition-all flex items-center justify-center gap-3 active:scale-95 group"
          >
            <div className="relative">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <div className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
            </div>
            Talk to Expert Doctor
          </button>
        )}
        
        <button
          onClick={() => window.open('https://www.google.com/maps/search/clinics+near+me', '_blank')}
          className="py-5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-900 rounded-2xl font-black uppercase tracking-widest shadow-xl transition-all flex items-center justify-center gap-3 active:scale-95"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          </svg>
          Clinic Finder
        </button>

        <button
          onClick={onReset}
          className="py-5 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-2xl font-black uppercase tracking-widest transition-all flex items-center justify-center gap-3 active:scale-95 sm:col-span-2 lg:col-span-1"
        >
          <svg className="w-5 h-5 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Reset Intake
        </button>
      </div>
    </div>
  );
};
