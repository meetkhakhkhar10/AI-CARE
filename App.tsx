
import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { SymptomForm } from './components/SymptomForm';
import { ResultView } from './components/ResultView';
import { ConsultationModule } from './components/ConsultationModule';
import { SymptomData, AppState, AssessmentResult } from './types';
import { analyzeSymptoms } from './services/geminiService';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    loading: false,
    result: null,
    error: null,
    consultationActive: false,
  });

  const handleSymptomSubmit = async (data: SymptomData) => {
    setState({ ...state, loading: true, error: null });
    
    try {
      const assessment = await analyzeSymptoms(data);
      setState({
        ...state,
        loading: false,
        result: assessment,
        error: null,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setState({
        ...state,
        loading: false,
        result: null,
        error: err.message || 'Diagnostic uplink failed. Re-check connectivity.',
      });
    }
  };

  const handleReset = () => {
    setState({
      loading: false,
      result: null,
      error: null,
      consultationActive: false,
    });
  };

  const toggleConsultation = (active: boolean) => {
    setState(prev => ({ ...prev, consultationActive: active }));
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-12 text-center md:text-left border-l-4 border-cyan-500 pl-8">
          <h1 className="text-4xl font-black text-white tracking-tighter sm:text-6xl uppercase heading-font leading-none">
            Humanitarian<br/><span className="text-cyan-400">Intelligence</span>
          </h1>
          <p className="mt-6 text-lg text-slate-400 leading-relaxed font-light max-w-2xl">
            A specialized feasibility prototype for the <span className="text-white font-bold italic">AI Impact Summit 2026</span>. 
            Engineered to provide immediate diagnostic clarity in resource-constrained environments.
          </p>
        </div>

        {state.error && (
          <div className="mb-8 p-6 bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl flex items-center gap-4 animate-bounce">
            <svg className="w-6 h-6 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="font-bold uppercase tracking-widest text-xs">{state.error}</span>
          </div>
        )}

        {state.result ? (
          <ResultView 
            result={state.result} 
            onReset={handleReset} 
            onRequestConsultation={() => toggleConsultation(true)} 
          />
        ) : (
          <SymptomForm onSubmit={handleSymptomSubmit} isLoading={state.loading} />
        )}

        {state.consultationActive && state.result && (
          <ConsultationModule 
            assessment={state.result} 
            onClose={() => toggleConsultation(false)} 
          />
        )}

        <section className="mt-20 pt-12 border-t border-white/5">
          <h3 className="text-[10px] font-black text-cyan-500 uppercase tracking-[0.4em] mb-8 text-center">Development Roadmap & Scaling</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-3xl glass-panel border-white/5">
              <span className="text-xs font-black text-white/40 block mb-2 uppercase">Expert Link</span>
              <h4 className="text-white font-bold mb-3 uppercase tracking-wider text-xs">Asynchronous Review</h4>
              <p className="text-xs text-slate-500 leading-relaxed">Integrated messaging with regional PHCs to allow doctors to review case data and visuals at their convenience.</p>
            </div>
            <div className="p-6 rounded-3xl glass-panel border-white/5">
              <span className="text-xs font-black text-white/40 block mb-2 uppercase">Observational AI</span>
              <h4 className="text-white font-bold mb-3 uppercase tracking-wider text-xs">Physical Markers</h4>
              <p className="text-xs text-slate-500 leading-relaxed">AI-guided camera capture to ensure health workers frame relevant physical co-factors (rashes, swelling) correctly for experts.</p>
            </div>
            <div className="p-6 rounded-3xl glass-panel border-white/5">
              <span className="text-xs font-black text-white/40 block mb-2 uppercase">Privacy First</span>
              <h4 className="text-white font-bold mb-3 uppercase tracking-wider text-xs">Ephemeral Media</h4>
              <p className="text-xs text-slate-500 leading-relaxed">Proprietary encryption and auto-deletion protocols to ensure no patient visuals are stored on local or remote servers.</p>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default App;
