import React, { useState } from 'react';
import {
  X,
  Compass,
  Download,
  Trash2,
  TrendingUp,
  Clock,
  Sparkles,
  BarChart3,
  FileText,
  Info,
} from 'lucide-react';
import { SessionRecord, VisualMode } from '../types';

interface ResearchDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  sessions: SessionRecord[];
  onClearSessions: () => void;
}

export const ResearchDashboard: React.FC<ResearchDashboardProps> = ({
  isOpen,
  onClose,
  sessions,
  onClearSessions,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'charts' | 'logs' | 'science'>('overview');

  if (!isOpen) return null;

  // Aggregate stats
  const totalSessions = sessions.length;
  const totalMinutes = Math.round(
    sessions.reduce((acc, s) => acc + s.durationSec, 0) / 60
  );
  
  const avgRelaxationGain = totalSessions > 0
    ? (
        sessions.reduce(
          (acc, s) => acc + (s.postSurvey.postRelaxation - s.preSurvey.baselineRelaxation),
          0
        ) / totalSessions
      ).toFixed(1)
    : '0.0';

  const avgAbsorption = totalSessions > 0
    ? (
        sessions.reduce((acc, s) => acc + s.postSurvey.postAbsorption, 0) / totalSessions
      ).toFixed(1)
    : '0.0';

  // Mode distribution
  const modeCounts: Record<VisualMode, number> = {
    fractal: 0,
    sacred: 0,
    hypnagogic: 0,
    perceptual: 0,
    manifold: 0,
    ganzfeld: 0,
  };
  sessions.forEach((s) => {
    if (modeCounts[s.visualMode] !== undefined) {
      modeCounts[s.visualMode]++;
    }
  });

  // Emotional valence distribution
  const valenceCounts: Record<string, number> = {};
  sessions.forEach((s) => {
    const v = s.postSurvey.emotionalValence || 'neutral';
    valenceCounts[v] = (valenceCounts[v] || 0) + 1;
  });

  // Time distortion distribution
  const timeDistCounts: Record<string, number> = {};
  sessions.forEach((s) => {
    const t = s.postSurvey.timeDistortion || 'accurate';
    timeDistCounts[t] = (timeDistCounts[t] || 0) + 1;
  });

  // Export JSON
  const exportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(sessions, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute('href', dataStr);
    dlAnchor.setAttribute('download', `noesis-research-data-${Date.now()}.json`);
    dlAnchor.click();
  };

  // Export CSV
  const exportCSV = () => {
    const headers = [
      'ID',
      'Timestamp',
      'Date',
      'DurationSec',
      'VisualMode',
      'ColorPalette',
      'MotionIntensity',
      'Contrast',
      'Brightness',
      'PreRelaxation',
      'PostRelaxation',
      'RelaxationDelta',
      'PostAbsorption',
      'EmotionalValence',
      'TimeDistortion',
      'AudioType',
      'Observations',
    ];

    const rows = sessions.map((s) => [
      s.id,
      s.timestamp,
      new Date(s.timestamp).toISOString(),
      s.durationSec,
      s.visualMode,
      s.colorPalette,
      s.motionIntensity,
      s.contrast,
      s.brightness,
      s.preSurvey.baselineRelaxation,
      s.postSurvey.postRelaxation,
      s.postSurvey.postRelaxation - s.preSurvey.baselineRelaxation,
      s.postSurvey.postAbsorption,
      s.postSurvey.emotionalValence,
      s.postSurvey.timeDistortion,
      s.audioType,
      `"${(s.postSurvey.subjectiveObservations || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute('href', encodeURI(csvContent));
    dlAnchor.setAttribute('download', `noesis-research-data-${Date.now()}.csv`);
    dlAnchor.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-[#090c15] border border-cyan-500/30 rounded-xl shadow-2xl flex flex-col text-slate-200 overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-[#0e1220]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-purple-950/60 border border-purple-500/40 text-purple-400">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold uppercase font-mono tracking-wider text-white">
                Research & Subjective Consciousness Records
              </h2>
              <p className="text-xs text-slate-400">
                Empirical session logs, relaxation metrics, and perceptual analytics
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {sessions.length > 0 && (
              <>
                <button
                  onClick={exportJSON}
                  className="px-2.5 py-1 text-xs font-mono bg-slate-900 border border-slate-700 hover:border-cyan-500 rounded text-cyan-300 transition-colors flex items-center gap-1 cursor-pointer"
                  title="Export JSON"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>JSON</span>
                </button>
                <button
                  onClick={exportCSV}
                  className="px-2.5 py-1 text-xs font-mono bg-slate-900 border border-slate-700 hover:border-cyan-500 rounded text-cyan-300 transition-colors flex items-center gap-1 cursor-pointer"
                  title="Export CSV"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>CSV</span>
                </button>
              </>
            )}
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-5 pt-3 border-b border-slate-800 bg-[#0c0e18] flex items-center gap-2">
          <button
            onClick={() => setActiveTab('overview')}
            className={`pb-2.5 text-xs font-mono uppercase tracking-wider transition-colors border-b-2 cursor-pointer ${
              activeTab === 'overview'
                ? 'border-cyan-400 text-cyan-300 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Overview & Metrics
          </button>
          <button
            onClick={() => setActiveTab('charts')}
            className={`pb-2.5 text-xs font-mono uppercase tracking-wider transition-colors border-b-2 cursor-pointer ${
              activeTab === 'charts'
                ? 'border-cyan-400 text-cyan-300 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Perceptual Visualizations
          </button>
          <button
            onClick={() => setActiveTab('logs')}
            className={`pb-2.5 text-xs font-mono uppercase tracking-wider transition-colors border-b-2 cursor-pointer ${
              activeTab === 'logs'
                ? 'border-cyan-400 text-cyan-300 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Session History ({sessions.length})
          </button>
          <button
            onClick={() => setActiveTab('science')}
            className={`pb-2.5 text-xs font-mono uppercase tracking-wider transition-colors border-b-2 cursor-pointer ${
              activeTab === 'science'
                ? 'border-cyan-400 text-cyan-300 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Research Integrity & Context
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* TAB 1: OVERVIEW & KEY METRICS */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Stat Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-lg bg-[#111424] border border-slate-800">
                  <div className="text-[10px] font-mono uppercase text-slate-400 flex items-center gap-1 mb-1">
                    <Clock className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Total Immersion</span>
                  </div>
                  <div className="text-xl font-bold font-mono text-white">{totalMinutes} min</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">{totalSessions} sessions logged</div>
                </div>

                <div className="p-3.5 rounded-lg bg-[#111424] border border-slate-800">
                  <div className="text-[10px] font-mono uppercase text-slate-400 flex items-center gap-1 mb-1">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Avg Relaxation Gain</span>
                  </div>
                  <div className="text-xl font-bold font-mono text-emerald-400">
                    +{avgRelaxationGain} <span className="text-xs text-slate-500">/ 10</span>
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">Post vs Pre baseline</div>
                </div>

                <div className="p-3.5 rounded-lg bg-[#111424] border border-slate-800">
                  <div className="text-[10px] font-mono uppercase text-slate-400 flex items-center gap-1 mb-1">
                    <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                    <span>Avg Visual Absorption</span>
                  </div>
                  <div className="text-xl font-bold font-mono text-purple-300">
                    {avgAbsorption} <span className="text-xs text-slate-500">/ 10</span>
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">Flow immersion score</div>
                </div>

                <div className="p-3.5 rounded-lg bg-[#111424] border border-slate-800">
                  <div className="text-[10px] font-mono uppercase text-slate-400 flex items-center gap-1 mb-1">
                    <BarChart3 className="w-3.5 h-3.5 text-blue-400" />
                    <span>Dominant Mode</span>
                  </div>
                  <div className="text-sm font-bold font-mono text-cyan-300 truncate mt-1">
                    {totalSessions === 0
                      ? 'N/A'
                      : Object.entries(modeCounts).sort((a, b) => b[1] - a[1])[0][0].toUpperCase()}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">Most explored state</div>
                </div>
              </div>

              {/* Research Integrity Banner */}
              <div className="p-4 rounded-lg bg-[#0e1220] border border-cyan-500/30 flex gap-3.5 text-xs text-slate-300 leading-relaxed">
                <Info className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-cyan-300 font-mono uppercase block mb-1">
                    Methodological Distinction: Subjective Reports vs Objective Biomarkers
                  </strong>
                  All metrics in this dashboard reflect self-reported phenomenological observations recorded via
                  standardized pre- and post-experience psychometric scales. They represent subjective cognitive
                  states (felt relaxation, perceived absorption, time perception) rather than direct EEG, fMRI, or
                  galvanic skin response measurements.
                </div>
              </div>

              {/* Recent Sessions List Preview */}
              <div>
                <h3 className="text-xs font-mono uppercase text-slate-400 tracking-wider mb-2 font-semibold">
                  Recent Explorations
                </h3>
                {sessions.length === 0 ? (
                  <div className="p-6 text-center text-xs font-mono text-slate-500 bg-[#0e1220] rounded-lg border border-slate-800">
                    No sessions recorded yet. Launch a session from the bottom dock to begin recording empirical data.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {sessions.slice(0, 3).map((s) => (
                      <div
                        key={s.id}
                        className="p-3 rounded-lg bg-[#111424] border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs font-mono"
                      >
                        <div className="flex items-center gap-3">
                          <span className="px-2 py-0.5 bg-cyan-950 text-cyan-300 rounded border border-cyan-500/40 uppercase">
                            {s.visualMode}
                          </span>
                          <span className="text-slate-300">
                            {Math.round(s.durationSec / 60)}m {s.durationSec % 60}s
                          </span>
                          <span className="text-slate-500 text-[11px]">
                            {new Date(s.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-slate-400">
                          <span>
                            Relaxation: <span className="text-cyan-300">{s.preSurvey.baselineRelaxation} → {s.postSurvey.postRelaxation}</span>
                          </span>
                          <span>
                            Absorption: <span className="text-purple-300">{s.postSurvey.postAbsorption}/10</span>
                          </span>
                          <span className="capitalize text-slate-300">
                            {s.postSurvey.emotionalValence.replace('_', ' ')}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: VISUAL CHARTS & CORRELATIONS */}
          {activeTab === 'charts' && (
            <div className="space-y-6">
              {sessions.length === 0 ? (
                <div className="p-8 text-center text-xs font-mono text-slate-500 bg-[#0e1220] rounded-lg border border-slate-800">
                  Data visualization requires completed session records. Complete at least one session to render distribution charts.
                </div>
              ) : (
                <>
                  {/* Chart 1: Visual Mode Exploration Frequency */}
                  <div className="p-4 rounded-lg bg-[#111424] border border-slate-800">
                    <div className="text-xs font-mono uppercase text-cyan-300 font-semibold mb-3 flex items-center justify-between">
                      <span>Visual Mode Exploration Frequency</span>
                      <span className="text-slate-400 text-[10px]">Counts per mode</span>
                    </div>
                    <div className="space-y-2">
                      {Object.entries(modeCounts).map(([mName, count]) => {
                        const pct = totalSessions > 0 ? (count / totalSessions) * 100 : 0;
                        return (
                          <div key={mName} className="space-y-1">
                            <div className="flex justify-between text-xs font-mono text-slate-300">
                              <span className="capitalize">{mName}</span>
                              <span className="text-cyan-400">{count} ({pct.toFixed(0)}%)</span>
                            </div>
                            <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Chart 2: Perceived Time Distortion */}
                  <div className="p-4 rounded-lg bg-[#111424] border border-slate-800">
                    <div className="text-xs font-mono uppercase text-purple-300 font-semibold mb-3 flex items-center justify-between">
                      <span>Subjective Time Distortion Distribution</span>
                      <span className="text-slate-400 text-[10px]">Perception vs Clock Time</span>
                    </div>
                    <div className="space-y-2">
                      {['much_slower', 'slower', 'accurate', 'faster', 'much_faster'].map((key) => {
                        const count = timeDistCounts[key] || 0;
                        const pct = totalSessions > 0 ? (count / totalSessions) * 100 : 0;
                        const labels: Record<string, string> = {
                          much_slower: 'Much Slower than Clock Time (Expanded Duration)',
                          slower: 'Slightly Slower',
                          accurate: 'Accurate / Normal Clock Time',
                          faster: 'Slightly Faster (Flew By)',
                          much_faster: 'Much Faster (Deep Flow State)',
                        };
                        return (
                          <div key={key} className="space-y-1">
                            <div className="flex justify-between text-xs font-mono text-slate-300">
                              <span>{labels[key]}</span>
                              <span className="text-purple-400">{count} ({pct.toFixed(0)}%)</span>
                            </div>
                            <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Chart 3: Emotional Valence Breakdown */}
                  <div className="p-4 rounded-lg bg-[#111424] border border-slate-800">
                    <div className="text-xs font-mono uppercase text-emerald-300 font-semibold mb-3">
                      Post-Session Emotional Valence Distribution
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {Object.entries(valenceCounts).map(([vName, count]) => (
                        <div key={vName} className="p-2.5 rounded bg-slate-900 border border-slate-800">
                          <div className="text-lg font-bold font-mono text-emerald-400">{count}</div>
                          <div className="text-[11px] font-mono text-slate-400 capitalize">
                            {vName.replace('_', ' ')}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB 3: FULL SESSION LOGS & EXPORT */}
          {activeTab === 'logs' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-400 uppercase">
                  Logged Entries: {sessions.length}
                </span>
                {sessions.length > 0 && (
                  <button
                    onClick={onClearSessions}
                    className="px-2.5 py-1 text-xs font-mono text-red-400 hover:text-red-300 hover:bg-red-950/40 rounded border border-red-900/60 transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear All Records</span>
                  </button>
                )}
              </div>

              {sessions.length === 0 ? (
                <div className="p-8 text-center text-xs font-mono text-slate-500 bg-[#0e1220] rounded-lg border border-slate-800">
                  No sessions have been recorded. Initiate an exploration session to log research data.
                </div>
              ) : (
                <div className="space-y-3">
                  {sessions.map((s, idx) => {
                    const delta = s.postSurvey.postRelaxation - s.preSurvey.baselineRelaxation;
                    return (
                      <div
                        key={s.id}
                        className="p-4 rounded-lg bg-[#101424] border border-slate-800 space-y-2 text-xs font-mono"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-cyan-400 font-bold">#{sessions.length - idx}</span>
                            <span className="px-2 py-0.5 rounded bg-cyan-950 border border-cyan-500/40 text-cyan-300 uppercase">
                              {s.visualMode}
                            </span>
                            <span className="text-slate-400">
                              {Math.floor(s.durationSec / 60)}m {s.durationSec % 60}s
                            </span>
                          </div>
                          <div className="text-slate-500 text-[11px]">
                            {new Date(s.timestamp).toLocaleString()}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-slate-300">
                          <div>
                            <span className="text-slate-500 block text-[10px]">Relaxation:</span>
                            <span className="text-cyan-300 font-bold">
                              {s.preSurvey.baselineRelaxation} → {s.postSurvey.postRelaxation} ({delta >= 0 ? `+${delta}` : delta})
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[10px]">Absorption:</span>
                            <span className="text-purple-300 font-bold">{s.postSurvey.postAbsorption}/10</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[10px]">Valence:</span>
                            <span className="capitalize">{s.postSurvey.emotionalValence.replace('_', ' ')}</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[10px]">Time Sense:</span>
                            <span className="capitalize">{s.postSurvey.timeDistortion.replace('_', ' ')}</span>
                          </div>
                        </div>

                        {s.postSurvey.subjectiveObservations && (
                          <div className="p-2.5 rounded bg-[#090b14] border border-slate-800 text-[11px] text-slate-300 font-sans italic mt-2">
                            "{s.postSurvey.subjectiveObservations}"
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: SCIENTIFIC CONTEXT & LITERATURE */}
          {activeTab === 'science' && (
            <div className="space-y-4 text-xs leading-relaxed text-slate-300">
              <div className="p-4 rounded-lg bg-[#0e1220] border border-slate-800 space-y-2">
                <h4 className="text-sm font-semibold text-white font-mono uppercase tracking-wide">
                  The Ganzfeld Effect (Metzger, 1930)
                </h4>
                <p>
                  In perceptual psychology, the <em>Ganzfeld</em> (German for "complete field") describes an unstructured,
                  homogeneous stimulation visual field. When the visual cortex receives no spatial contrast boundaries,
                  the neural visual processing architecture rapidly shifts from sensory processing to spontaneous internal
                  imagery (hypnagogic phosphenes) and increases in resting-state alpha band EEG rhythms (8–12 Hz).
                </p>
              </div>

              <div className="p-4 rounded-lg bg-[#0e1220] border border-slate-800 space-y-2">
                <h4 className="text-sm font-semibold text-white font-mono uppercase tracking-wide">
                  Spatial Symmetry & Visual Attention (Mandalas & Sacred Geometry)
                </h4>
                <p>
                  Radial and bilateral spatial symmetries recruit retinotopic areas V1 through V4 with high metabolic
                  efficiency. Research in neuroaesthetics (e.g., Ramachandran & Hirstein) indicates that high-symmetry,
                  focal radial geometry reduces cognitive load and promotes effortless sustained visual fixation,
                  often accompanied by feelings of centering and somatic relaxation.
                </p>
              </div>

              <div className="p-4 rounded-lg bg-[#0e1220] border border-slate-800 space-y-2">
                <h4 className="text-sm font-semibold text-white font-mono uppercase tracking-wide">
                  Optical Flow & Motion Aftereffect (Perceptual Motion)
                </h4>
                <p>
                  Continuous logarithmic spirals and expanding concentric ripples stimulate direction-selective neurons
                  in middle temporal (MT/V5) visual areas. Adaptation to continuous inward or outward optical flow
                  induces temporary perceived expansion or contraction upon fixation shift, demonstrating the dynamic
                  plasticity of human motion processing.
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-amber-950/20 border border-amber-600/30 text-amber-200/90 text-xs font-mono">
                <strong>Scientific Rigor Note:</strong> NOESIS generates procedural mathematics for perceptual contemplation.
                The application does not claim to induce certified neurological states or substitute for clinical
                neurofeedback.
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-[#0e1220] flex items-center justify-between text-xs font-mono text-slate-400">
          <span>NOESIS Consciousness Exploration v1.0</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-purple-950 hover:bg-purple-900 border border-purple-500/50 text-purple-300 rounded-lg transition-colors cursor-pointer"
          >
            Back to Visualizer
          </button>
        </div>
      </div>
    </div>
  );
};
