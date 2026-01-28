
import React, { useState } from 'react';
import { SymptomData, Gender } from '../types';

interface SymptomFormProps {
  onSubmit: (data: SymptomData) => void;
  isLoading: boolean;
}

export const SymptomForm: React.FC<SymptomFormProps> = ({ onSubmit, isLoading }) => {
  const [formData, setFormData] = useState<SymptomData>({
    age: 25,
    gender: 'Other',
    symptoms: '',
    temperature: 37,
    hasCough: false,
    hasFatigue: false,
    hasHeadache: false,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const simulateHighRisk = () => {
    const highRiskData: SymptomData = {
      age: 72,
      gender: 'Male',
      symptoms: 'Severe respiratory distress, chest pain, and persistent high fever for 4 days. Visible cyanosis.',
      temperature: 39.5,
      hasCough: true,
      hasFatigue: true,
      hasHeadache: true,
    };
    onSubmit(highRiskData);
  };

  return (
    <div className="glass-panel rounded-3xl overflow-hidden border border-white/10">
      <div className="p-8 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 bg-cyan-500/10 rounded-full flex items-center justify-center border border-cyan-500/30">
              <svg className="w-6 h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#0a0f1e] animate-pulse"></div>
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight uppercase heading-font">Patient Intake</h2>
            <p className="text-slate-400 text-xs font-semibold tracking-wide uppercase opacity-70">Case ID: 2026-X84-09</p>
          </div>
        </div>
        <div className="hidden sm:block text-right">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Input Mode</p>
            <p className="text-cyan-400 font-bold text-xs">Diagnostic Prototype</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Patient Age</label>
            <input
              type="number"
              required
              min="0"
              max="120"
              value={formData.age}
              onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) })}
              className="w-full px-5 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all outline-none text-white font-medium"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Biological Sex</label>
            <select
              value={formData.gender}
              onChange={(e) => setFormData({ ...formData, gender: e.target.value as Gender })}
              className="w-full px-5 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all outline-none text-white font-medium appearance-none"
            >
              <option value="Male" className="bg-slate-900">Male</option>
              <option value="Female" className="bg-slate-900">Female</option>
              <option value="Other" className="bg-slate-900">Other</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Clinical Symptom Description</label>
          <textarea
            required
            placeholder="Describe duration, intensity, and location of symptoms..."
            value={formData.symptoms}
            onChange={(e) => setFormData({ ...formData, symptoms: e.target.value })}
            className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all outline-none h-32 text-white font-medium placeholder:text-slate-600"
          />
        </div>

        <div className="space-y-4">
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Co-factor Verification</label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${formData.hasCough ? 'border-cyan-500/50 bg-cyan-500/10' : 'bg-white/5 border-white/5 hover:border-white/10'}`}>
              <input
                type="checkbox"
                checked={formData.hasCough}
                onChange={(e) => setFormData({ ...formData, hasCough: e.target.checked })}
                className="w-5 h-5 accent-cyan-500 rounded bg-slate-800"
              />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Coughing</span>
            </label>
            <label className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${formData.hasFatigue ? 'border-cyan-500/50 bg-cyan-500/10' : 'bg-white/5 border-white/5 hover:border-white/10'}`}>
              <input
                type="checkbox"
                checked={formData.hasFatigue}
                onChange={(e) => setFormData({ ...formData, hasFatigue: e.target.checked })}
                className="w-5 h-5 accent-cyan-500 rounded bg-slate-800"
              />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Fatigue</span>
            </label>
            <label className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${formData.hasHeadache ? 'border-cyan-500/50 bg-cyan-500/10' : 'bg-white/5 border-white/5 hover:border-white/10'}`}>
              <input
                type="checkbox"
                checked={formData.hasHeadache}
                onChange={(e) => setFormData({ ...formData, hasHeadache: e.target.checked })}
                className="w-5 h-5 accent-cyan-500 rounded bg-slate-800"
              />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Headache</span>
            </label>
          </div>
        </div>

        <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="submit"
            disabled={isLoading}
            className={`py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-slate-900 shadow-2xl transition-all flex items-center justify-center gap-4 ${isLoading ? 'bg-slate-700 cursor-not-allowed text-slate-400' : 'bg-gradient-to-r from-cyan-400 to-emerald-400 hover:shadow-cyan-500/20 hover:scale-[1.01] active:scale-[0.98]'}`}
          >
            {isLoading ? "Analyzing..." : "Start Assessment"}
          </button>
          
          <button
            type="button"
            onClick={simulateHighRisk}
            disabled={isLoading}
            className="py-5 bg-white/5 border border-white/10 rounded-2xl font-black uppercase tracking-[0.2em] text-white hover:bg-white/10 transition-all text-xs"
          >
            Simulate High Risk (Demo)
          </button>
        </div>
      </form>
    </div>
  );
};
