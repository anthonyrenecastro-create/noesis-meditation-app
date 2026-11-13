import React, { useState } from 'react';
import { Award, CheckCircle, Clock } from 'lucide-react';
import { PostSurveyData } from '../types';

interface PostSessionModalProps {
  isOpen: boolean;
  actualDurationSec: number;
  onSave: (data: PostSurveyData) => void;
}

export const PostSessionModal: React.FC<PostSessionModalProps> = ({
  isOpen,
  actualDurationSec,
  onSave,
}) => {
  const [relaxation, setRelaxation] = useState<number>(8);
  const [absorption, setAbsorption] = useState<number>(7);
  const [valence, setValence] = useState<PostSurveyData['emotionalValence']>('deeply_calm');
  const [timeDistortion, setTimeDistortion] = useState<PostSurveyData['timeDistortion']>('slower');
  const [observations, setObservations] = useState<string>('');

  if (!isOpen) return null;

  const minutes = Math.floor(actualDurationSec / 60);
  const seconds = actualDurationSec % 60;
  const timeFormatted = `${minutes}m ${seconds}s`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      postRelaxation: relaxation,
      postAbsorption: absorption,
      emotionalValence: valence,
      timeDistortion,
      subjectiveObservations: observations.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
      <div className="relative w-full max-w-xl bg-[#0d101a] border border-cyan-500/30 rounded-xl shadow-2xl p-6 text-slate-200">
        <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-800">
          <div className="p-2 rounded-lg bg-purple-950/60 border border-purple-500/40 text-purple-400">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white uppercase font-mono tracking-wide">
              Post-Session Subjective Report
            </h3>
            <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              Completed Duration: <span className="text-cyan-300 font-mono font-medium">{timeFormatted}</span>
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="flex justify-between text-xs font-mono mb-1 text-slate-300">
              <span>Post-Session Relaxation (1 = High Stress, 10 = Profound Calm)</span>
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
              <span>Visual Absorption (1 = Distracted, 10 = Total Immersive Flow)</span>
              <span className="text-purple-400 font-bold">{absorption}/10</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={absorption}
              onChange={(e) => setAbsorption(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1.5">
                Emotional State / Valence
              </label>
              <select
                value={valence}
                onChange={(e) => setValence(e.target.value as PostSurveyData['emotionalValence'])}
                className="w-full bg-[#121624] border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 font-mono focus:border-cyan-400 focus:outline-none"
              >
                <option value="deeply_calm">Deeply Calm</option>
                <option value="grounded">Grounded & Centered</option>
                <option value="introspective">Introspective / Contemplative</option>
                <option value="energized">Refreshed & Energized</option>
                <option value="neutral">Neutral</option>
                <option value="restless">Restless</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1.5">
                Perceived Time Distortion
              </label>
              <select
                value={timeDistortion}
                onChange={(e) => setTimeDistortion(e.target.value as PostSurveyData['timeDistortion'])}
                className="w-full bg-[#121624] border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 font-mono focus:border-cyan-400 focus:outline-none"
              >
                <option value="much_slower">Much Slower than Clock Time</option>
                <option value="slower">Slightly Slower</option>
                <option value="accurate">Normal / Accurate</option>
                <option value="faster">Slightly Faster (Flew By)</option>
                <option value="much_faster">Much Faster than Clock Time</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1.5">
              Subjective Observations & Phenomenological Notes (Optional)
            </label>
            <textarea
              rows={3}
              value={observations}
              onChange={(e) => setObservations(e.target.value)}
              placeholder="e.g. Sensations of depth, afterimages, shift in breathing pattern, hypnagogic imagery, mental clarity..."
              className="w-full bg-[#121624] border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 font-sans focus:border-cyan-400 focus:outline-none resize-none"
            />
          </div>

          <div className="pt-3 border-t border-slate-800 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-400 hover:to-cyan-400 text-black font-semibold text-xs rounded-lg transition-all shadow-md shadow-purple-950 font-mono uppercase tracking-wider flex items-center gap-2"
            >
              <CheckCircle className="w-4 h-4" />
              Save to Research Record
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
