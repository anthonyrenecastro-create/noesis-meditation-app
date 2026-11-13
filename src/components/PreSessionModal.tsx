import React, { useState } from 'react';
import { Sparkles, Compass, X } from 'lucide-react';
import { PreSurveyData } from '../types';

interface PreSessionModalProps {
  isOpen: boolean;
  targetDurationMin: number;
  onCancel: () => void;
  onProceed: (data: PreSurveyData) => void;
}

export const PreSessionModal: React.FC<PreSessionModalProps> = ({
  isOpen,
  targetDurationMin,
  onCancel,
  onProceed,
}) => {
  const [relaxation, setRelaxation] = useState<number>(5);
  const [energy, setEnergy] = useState<number>(5);
  const [focus, setFocus] = useState<number>(5);
  const [intent, setIntent] = useState<string>('Visual Relaxation & Stress Reduction');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onProceed({
      baselineRelaxation: relaxation,
      baselineEnergy: energy,
      baselineFocus: focus,
      intent,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
      <div className="relative w-full max-w-lg bg-[#0d101a] border border-cyan-500/30 rounded-xl shadow-2xl p-6 text-slate-200">
        <button
          onClick={onCancel}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-white rounded-lg"
          title="Cancel"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-800">
          <div className="p-2 rounded-lg bg-cyan-950/60 border border-cyan-500/40 text-cyan-400">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white uppercase font-mono tracking-wide">
              Pre-Session Baseline Check
            </h3>
            <p className="text-xs text-slate-400">
              Session Duration: {targetDurationMin} minutes • Record initial subjective state
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="flex justify-between text-xs font-mono mb-1 text-slate-300">
              <span>Baseline Relaxation (1 = Tense, 10 = Deeply Calm)</span>
              <span className="text-cyan-400 font-bold">{relaxation}/10</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={relaxation}
              onChange={(e) => setRelaxation(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-mono mb-1 text-slate-300">
              <span>Physical Energy (1 = Lethargic, 10 = High Energy)</span>
              <span className="text-cyan-400 font-bold">{energy}/10</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={energy}
              onChange={(e) => setEnergy(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-mono mb-1 text-slate-300">
              <span>Mental Focus (1 = Scattered, 10 = Laser Sharp)</span>
              <span className="text-cyan-400 font-bold">{focus}/10</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={focus}
              onChange={(e) => setFocus(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1.5">
              Primary Intent for this Session
            </label>
            <select
              value={intent}
              onChange={(e) => setIntent(e.target.value)}
              className="w-full bg-[#121624] border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 font-mono focus:border-cyan-400 focus:outline-none"
            >
              <option value="Visual Relaxation & Stress Reduction">Visual Relaxation & Stress Reduction</option>
              <option value="Perceptual Psychology Observation">Perceptual Psychology Observation</option>
              <option value="Hypnagogic State Exploration">Hypnagogic State Exploration</option>
              <option value="Sacred Geometry Contemplation">Sacred Geometry Contemplation</option>
              <option value="Ganzfeld Sensory Deprivation / Uniformity">Ganzfeld Sensory Uniformity</option>
              <option value="Mathematical Curiosity">Mathematical Curiosity</option>
            </select>
          </div>

          <div className="pt-3 border-t border-slate-800 flex justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-xs font-mono text-slate-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-semibold text-xs rounded-lg transition-all shadow-md shadow-cyan-950 font-mono uppercase tracking-wider flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Begin Session
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
