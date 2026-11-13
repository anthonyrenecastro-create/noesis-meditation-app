import React, { useState } from 'react';
import {
  Play,
  Pause,
  Square,
  Volume2,
  VolumeX,
  ChevronDown,
  ChevronUp,
  Shield,
  Zap,
  Sliders,
  Compass,
  Flame,
  Activity,
  Radio,
} from 'lucide-react';
import { AudioSettings, AudioType, ColorPalette, ModulationParams, SessionStatus, VisualMode } from '../types';
import { soundEngine } from '../audio/AudioEngine';

interface CinemaDockProps {
  mode: VisualMode;
  onSelectMode: (mode: VisualMode) => void;
  palette: ColorPalette;
  onSelectPalette: (palette: ColorPalette) => void;
  modulation: ModulationParams;
  onUpdateModulation: (params: Partial<ModulationParams>) => void;
  audioSettings: AudioSettings;
  onUpdateAudio: (settings: Partial<AudioSettings>) => void;
  sessionStatus: SessionStatus;
  elapsedSec: number;
  targetDurationSec: number;
  onStartSession: (durationMin: number) => void;
  onPauseResumeSession: () => void;
  onStopSession: () => void;
  isBlackout: boolean;
  onToggleBlackout: () => void;
  onOpenLaboratory: () => void;
  onOpenResearch: () => void;
  onOpenSafety: () => void;
}

const MODES: { id: VisualMode; name: string; tag: string; desc: string }[] = [
  { id: 'fractal', name: 'Fractal Immersion', tag: 'Mode A', desc: 'Mandelbrot & Julia Zoom' },
  { id: 'sacred', name: 'Sacred Geometry', tag: 'Mode B', desc: 'Mandalas & Metatron' },
  { id: 'hypnagogic', name: 'Hypnagogic Flow', tag: 'Mode C', desc: 'Organic Dream Fields' },
  { id: 'perceptual', name: 'Perceptual Motion', tag: 'Mode D', desc: 'Spirals & Wave Fields' },
  { id: 'manifold', name: 'Recursive Manifold', tag: 'Mode E', desc: '3D Attractor Topology' },
  { id: 'ganzfeld', name: 'Ganzfeld Environment', tag: 'Mode F', desc: 'Uniform Diffused Field' },
];

const PALETTES: { id: ColorPalette; label: string; preview: string }[] = [
  { id: 'cosmic', label: 'Cosmic', preview: 'bg-gradient-to-r from-blue-900 via-indigo-600 to-pink-500' },
  { id: 'bioluminescent', label: 'Bio-Teal', preview: 'bg-gradient-to-r from-teal-900 via-cyan-500 to-emerald-400' },
  { id: 'infrared', label: 'Infrared', preview: 'bg-gradient-to-r from-stone-900 via-red-700 to-amber-500' },
  { id: 'monochrome', label: 'Mono', preview: 'bg-gradient-to-r from-slate-900 via-slate-500 to-slate-200' },
  { id: 'twilight', label: 'Twilight', preview: 'bg-gradient-to-r from-purple-950 via-violet-700 to-orange-400' },
  { id: 'aurora', label: 'Aurora', preview: 'bg-gradient-to-r from-emerald-950 via-teal-500 to-fuchsia-500' },
  { id: 'solaris', label: 'Solaris', preview: 'bg-gradient-to-r from-amber-950 via-amber-600 to-yellow-300' },
  { id: 'ganzfeld-warm', label: 'Ganzfeld Peach', preview: 'bg-gradient-to-r from-orange-200 via-rose-300 to-amber-200' },
];

export const CinemaDock: React.FC<CinemaDockProps> = ({
  mode,
  onSelectMode,
  palette,
  onSelectPalette,
  modulation,
  onUpdateModulation,
  audioSettings,
  onUpdateAudio,
  sessionStatus,
  elapsedSec,
  targetDurationSec,
  onStartSession,
  onPauseResumeSession,
  onStopSession,
  isBlackout,
  onToggleBlackout,
  onOpenLaboratory,
  onOpenResearch,
  onOpenSafety,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<'modes' | 'modulate' | 'strobe' | 'sound' | 'session'>('modes');
  const [selectedDurationMin, setSelectedDurationMin] = useState(5);

  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const isSessionRunning = sessionStatus === 'active' || sessionStatus === 'paused';
  const isStrobeActive = modulation.strobe?.enabled;

  const handleToggleAudio = () => {
    soundEngine.resumeContext();
    onUpdateAudio({ enabled: !audioSettings.enabled });
  };

  const handleSelectSoundType = (t: AudioType) => {
    soundEngine.resumeContext();
    onUpdateAudio({ type: t, enabled: true });
  };

  const handleToggleStrobe = () => {
    const nextState = !modulation.strobe?.enabled;
    onUpdateModulation({
      strobe: {
        ...(modulation.strobe || {
          frequency: 10,
          intensity: 80,
          waveform: 'square',
          dutyCycle: 0.5,
          colorMode: 'white',
          syncAudioPulse: false,
        }),
        enabled: nextState,
      },
    });
  };

  const handleUpdateStrobe = (partial: Partial<typeof modulation.strobe>) => {
    onUpdateModulation({
      strobe: {
        ...(modulation.strobe || {
          enabled: true,
          frequency: 10,
          intensity: 80,
          waveform: 'square',
          dutyCycle: 0.5,
          colorMode: 'white',
          syncAudioPulse: false,
        }),
        ...partial,
      },
    });
  };

  return (
    <div
      className={`fixed z-40 transition-transform duration-300 ease-out left-1/2 -translate-x-1/2 ${
        isCollapsed ? 'translate-y-[calc(100%-36px)]' : 'translate-y-0'
      }`}
      style={{
        bottom: '16px',
        maxWidth: 'min(980px, 95vw)',
        width: '100%',
      }}
    >
      {/* Top Handle Bar */}
      <div className="flex justify-between items-center mb-1.5 px-3">
        <div className="flex items-center gap-2">
          {/* Blackout Emergency Button */}
          <button
            onClick={onToggleBlackout}
            className={`px-3 py-1 text-xs font-mono font-bold tracking-wider rounded border uppercase flex items-center gap-1.5 transition-all shadow-md cursor-pointer ${
              isBlackout
                ? 'bg-red-600 border-red-400 text-white shadow-red-900/80'
                : 'bg-red-950/70 border-red-700/60 text-red-300 hover:bg-red-900 hover:text-white'
            }`}
            title="Emergency Blackout (cuts all visuals & audio instantly)"
          >
            <Zap className="w-3.5 h-3.5 text-red-400" />
            {isBlackout ? 'RESTORE DISPLAY' : 'BLACKOUT'}
          </button>

          {/* Quick Strobe / Flash Toggle */}
          <button
            onClick={handleToggleStrobe}
            className={`px-2.5 py-1 text-xs font-mono rounded border transition-colors flex items-center gap-1 cursor-pointer ${
              isStrobeActive
                ? 'bg-amber-500/20 border-amber-400 text-amber-300 font-bold shadow-md shadow-amber-950/40'
                : 'bg-slate-900/80 border-slate-700 text-slate-400 hover:text-amber-300'
            }`}
            title="Toggle Stroboscopic / Flashing Light Effect"
          >
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span>STROBE: {isStrobeActive ? `${modulation.strobe?.frequency}Hz` : 'OFF'}</span>
          </button>

          {/* Reduced Motion Toggle */}
          <button
            onClick={() => onUpdateModulation({ reducedMotion: !modulation.reducedMotion })}
            className={`px-2.5 py-1 text-xs font-mono rounded border transition-colors flex items-center gap-1 cursor-pointer hidden sm:flex ${
              modulation.reducedMotion
                ? 'bg-cyan-950 border-cyan-500 text-cyan-300'
                : 'bg-slate-900/80 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
            title="Toggle Low Motion & Safe Contrast Mode"
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Low Motion: {modulation.reducedMotion ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        {/* Central Collapse Handle */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="px-4 py-1 bg-[#101422] border border-cyan-500/30 rounded-t-lg text-xs font-mono text-cyan-400 hover:text-cyan-300 transition-colors flex items-center gap-1 shadow-lg cursor-pointer"
        >
          {isCollapsed ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          <span className="uppercase tracking-wider">{isCollapsed ? 'Show Controls' : 'Hide Controls'}</span>
        </button>

        {/* Quick Navigation to Laboratory and Research */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenLaboratory}
            className="px-2.5 py-1 text-xs font-mono rounded border border-slate-700 bg-slate-900/80 text-cyan-400 hover:border-cyan-500 hover:text-white transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Laboratory</span>
          </button>
          <button
            onClick={onOpenResearch}
            className="px-2.5 py-1 text-xs font-mono rounded border border-slate-700 bg-slate-900/80 text-purple-400 hover:border-purple-500 hover:text-white transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5 text-purple-400" />
            <span className="hidden sm:inline">Research</span>
          </button>
        </div>
      </div>

      {/* Main Unified Glass Dock Container */}
      <div className="bg-[#0b0e18] border border-slate-800 rounded-xl shadow-2xl p-3.5 text-slate-200">
        {/* Navigation Tabs Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 mb-3 gap-2 flex-wrap">
          <div className="flex items-center gap-1 bg-slate-950/80 p-1 rounded-lg border border-slate-800 overflow-x-auto">
            <button
              onClick={() => setActiveTab('modes')}
              className={`px-2.5 py-1 rounded text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'modes'
                  ? 'bg-cyan-950/90 text-cyan-300 font-semibold border border-cyan-600/50'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Visual Modes
            </button>
            <button
              onClick={() => setActiveTab('modulate')}
              className={`px-2.5 py-1 rounded text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'modulate'
                  ? 'bg-cyan-950/90 text-cyan-300 font-semibold border border-cyan-600/50'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Light & Palette
            </button>
            <button
              onClick={() => setActiveTab('strobe')}
              className={`px-2.5 py-1 rounded text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === 'strobe'
                  ? 'bg-amber-950/90 text-amber-300 font-semibold border border-amber-500/50'
                  : isStrobeActive
                  ? 'text-amber-400 font-medium'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Flame className="w-3 h-3 text-amber-400" />
              <span>Strobe & Flash</span>
              {isStrobeActive && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />}
            </button>
            <button
              onClick={() => setActiveTab('sound')}
              className={`px-2.5 py-1 rounded text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                activeTab === 'sound'
                  ? 'bg-cyan-950/90 text-cyan-300 font-semibold border border-cyan-600/50'
                  : audioSettings.enabled
                  ? 'text-cyan-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Radio className="w-3 h-3" />
              <span>Soundscapes</span>
            </button>
            <button
              onClick={() => setActiveTab('session')}
              className={`px-2.5 py-1 rounded text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'session'
                  ? 'bg-cyan-950/90 text-cyan-300 font-semibold border border-cyan-600/50'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Session Timer
            </button>
          </div>

          {/* Active Session Status Readout */}
          <div className="flex items-center gap-3">
            {isSessionRunning ? (
              <div className="flex items-center gap-2 bg-[#121626] border border-cyan-500/40 px-3 py-1 rounded-lg">
                <span className="text-xs font-mono text-cyan-400 uppercase font-semibold">
                  {sessionStatus === 'paused' ? 'PAUSED' : 'SESSION RUNNING'}:
                </span>
                <span className="text-sm font-mono font-bold text-white tracking-widest">
                  {formatTime(elapsedSec)} / {formatTime(targetDurationSec)}
                </span>
                <button
                  onClick={onPauseResumeSession}
                  className="p-1 text-slate-300 hover:text-cyan-300 cursor-pointer"
                  title={sessionStatus === 'paused' ? 'Resume' : 'Pause'}
                >
                  {sessionStatus === 'paused' ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                </button>
                <button
                  onClick={onStopSession}
                  className="p-1 text-slate-300 hover:text-red-400 cursor-pointer"
                  title="Stop Session"
                >
                  <Square className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-slate-400 hidden sm:inline">Quick Session:</span>
                {[2, 5, 10, 15].map((mins) => (
                  <button
                    key={mins}
                    onClick={() => {
                      setSelectedDurationMin(mins);
                      onStartSession(mins);
                    }}
                    className="px-2.5 py-1 text-xs font-mono bg-slate-900 border border-slate-700 hover:border-cyan-500 rounded text-slate-300 hover:text-cyan-300 transition-colors cursor-pointer"
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Tab 1: Visual Modes */}
        {activeTab === 'modes' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
            {MODES.map((m) => {
              const isSelected = mode === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => onSelectMode(m.id)}
                  className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-cyan-950/50 border-cyan-400 text-white ring-1 ring-cyan-500/50'
                      : 'bg-[#101422] border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] font-mono text-cyan-400/80 uppercase font-semibold">{m.tag}</span>
                    {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />}
                  </div>
                  <div className="text-xs font-semibold text-slate-200 truncate">{m.name}</div>
                  <div className="text-[10px] text-slate-500 truncate mt-0.5">{m.desc}</div>
                </button>
              );
            })}
          </div>
        )}

        {/* Tab 2: Light & Palette Modulation */}
        {activeTab === 'modulate' && (
          <div className="space-y-3">
            <div>
              <div className="text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wide">
                Active Color Spectrum:
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                {PALETTES.map((p) => {
                  const isSel = palette === p.id;
                  return (
                    <button
                      key={p.id}
                      onClick={() => onSelectPalette(p.id)}
                      className={`p-1.5 rounded-lg border text-center transition-all cursor-pointer ${
                        isSel
                          ? 'bg-cyan-950/60 border-cyan-400 ring-1 ring-cyan-400'
                          : 'bg-[#101422] border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className={`w-full h-3.5 rounded ${p.preview} mb-1`} />
                      <span className="text-[10px] font-mono text-slate-300 block truncate">{p.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
              <div>
                <div className="flex justify-between text-xs font-mono text-slate-400 mb-1">
                  <span>Brightness</span>
                  <span className="text-cyan-300">{modulation.brightness}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={modulation.brightness}
                  onChange={(e) => onUpdateModulation({ brightness: Number(e.target.value) })}
                  className="w-full h-1 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono text-slate-400 mb-1">
                  <span>Contrast</span>
                  <span className="text-cyan-300">{modulation.contrast}%</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="100"
                  value={modulation.contrast}
                  onChange={(e) => onUpdateModulation({ contrast: Number(e.target.value) })}
                  className="w-full h-1 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono text-slate-400 mb-1">
                  <span>Motion Speed</span>
                  <span className="text-cyan-300">{(modulation.speedMultiplier).toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1.5"
                  step="0.05"
                  value={modulation.speedMultiplier}
                  onChange={(e) => onUpdateModulation({ speedMultiplier: Number(e.target.value) })}
                  className="w-full h-1 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Stroboscopic / Flashing Light Engine */}
        {activeTab === 'strobe' && (
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-[#101422] p-2.5 rounded-lg border border-slate-800">
              <div className="flex items-center gap-3">
                <button
                  onClick={handleToggleStrobe}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold tracking-wider uppercase transition-all flex items-center gap-2 cursor-pointer ${
                    isStrobeActive
                      ? 'bg-amber-500 text-black shadow-lg shadow-amber-950 font-black'
                      : 'bg-slate-900 border border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  <Flame className="w-4 h-4 fill-current" />
                  <span>{isStrobeActive ? 'STROBE ACTIVE' : 'ENABLE STROBE'}</span>
                </button>

                <div className="text-xs font-mono text-slate-300">
                  Photic Frequency:{' '}
                  <span className="text-amber-400 font-bold text-sm">
                    {modulation.strobe?.frequency || 10} Hz
                  </span>
                </div>
              </div>

              {/* Brainwave Entrainment Frequency Presets */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] font-mono text-slate-500 uppercase">Photic Bands:</span>
                {[
                  { label: 'Delta', hz: 2.5 },
                  { label: 'Theta', hz: 6.0 },
                  { label: 'Alpha', hz: 10.0 },
                  { label: 'Beta', hz: 18.0 },
                  { label: 'Gamma', hz: 40.0 },
                ].map((band) => (
                  <button
                    key={band.label}
                    onClick={() => {
                      handleUpdateStrobe({ enabled: true, frequency: band.hz });
                    }}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono border transition-colors cursor-pointer ${
                      isStrobeActive && modulation.strobe?.frequency === band.hz
                        ? 'bg-amber-950 border-amber-400 text-amber-300 font-bold'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-amber-200'
                    }`}
                  >
                    {band.label} ({band.hz}Hz)
                  </button>
                ))}
              </div>
            </div>

            {/* Strobe Controls Sliders & Waveforms */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-1">
              {/* Frequency Slider */}
              <div>
                <div className="flex justify-between text-xs font-mono text-slate-400 mb-1">
                  <span>Frequency (1–40 Hz)</span>
                  <span className="text-amber-400 font-bold">{modulation.strobe?.frequency || 10} Hz</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="40"
                  step="0.5"
                  value={modulation.strobe?.frequency || 10}
                  onChange={(e) => handleUpdateStrobe({ frequency: Number(e.target.value) })}
                  className="w-full h-1 bg-slate-800 rounded cursor-pointer accent-amber-400"
                />
              </div>

              {/* Intensity Slider */}
              <div>
                <div className="flex justify-between text-xs font-mono text-slate-400 mb-1">
                  <span>Flash Intensity</span>
                  <span className="text-amber-400 font-bold">{modulation.strobe?.intensity ?? 80}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={modulation.strobe?.intensity ?? 80}
                  onChange={(e) => handleUpdateStrobe({ intensity: Number(e.target.value) })}
                  className="w-full h-1 bg-slate-800 rounded cursor-pointer accent-amber-400"
                />
              </div>

              {/* Waveform Selector */}
              <div>
                <div className="text-xs font-mono text-slate-400 mb-1">Waveform Profile</div>
                <div className="grid grid-cols-3 gap-1">
                  {(['square', 'sine', 'pulse'] as const).map((w) => (
                    <button
                      key={w}
                      onClick={() => handleUpdateStrobe({ waveform: w })}
                      className={`py-1 text-[11px] font-mono rounded border capitalize transition-colors cursor-pointer ${
                        (modulation.strobe?.waveform || 'square') === w
                          ? 'bg-amber-950 border-amber-400 text-amber-300 font-bold'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Mode Selector */}
              <div>
                <div className="text-xs font-mono text-slate-400 mb-1">Strobe Color Mode</div>
                <div className="grid grid-cols-4 gap-1">
                  {[
                    { id: 'white', label: 'White' },
                    { id: 'color', label: 'Color' },
                    { id: 'inverted', label: 'Invert' },
                    { id: 'dark', label: 'Dark' },
                  ].map((cm) => (
                    <button
                      key={cm.id}
                      onClick={() => handleUpdateStrobe({ colorMode: cm.id as any })}
                      className={`py-1 text-[10px] font-mono rounded border capitalize transition-colors cursor-pointer ${
                        (modulation.strobe?.colorMode || 'white') === cm.id
                          ? 'bg-amber-950 border-amber-400 text-amber-300 font-bold'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {cm.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Soundscapes (Fixed & Direct User Gesture Resume) */}
        {activeTab === 'sound' && (
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={handleToggleAudio}
                  className={`p-2.5 rounded-lg border transition-colors flex items-center gap-2 cursor-pointer ${
                    audioSettings.enabled
                      ? 'bg-cyan-950 border-cyan-400 text-cyan-300 font-mono font-semibold'
                      : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {audioSettings.enabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  <span className="text-xs uppercase">{audioSettings.enabled ? 'Sound Active' : 'Sound Muted'}</span>
                </button>

                <div className="flex items-center gap-1 bg-[#101422] p-1 rounded-lg border border-slate-800">
                  {(['pink', 'brown', 'ocean', 'drone', 'harmonic'] as AudioType[]).map((t) => (
                    <button
                      key={t}
                      onClick={() => handleSelectSoundType(t)}
                      className={`px-2.5 py-1 text-xs font-mono rounded capitalize transition-colors cursor-pointer ${
                        audioSettings.type === t && audioSettings.enabled
                          ? 'bg-cyan-950 border border-cyan-500/50 text-cyan-300 font-medium'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-4 w-full sm:w-auto">
                <div className="w-36">
                  <div className="flex justify-between text-xs font-mono text-slate-400 mb-1">
                    <span>Volume</span>
                    <span className="text-cyan-300">{audioSettings.volume}%</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="100"
                    value={audioSettings.volume}
                    onChange={(e) => {
                      soundEngine.resumeContext();
                      onUpdateAudio({ volume: Number(e.target.value) });
                    }}
                    className="w-full h-1 bg-slate-800 rounded cursor-pointer"
                  />
                </div>

                <div className="w-36">
                  <div className="flex justify-between text-xs font-mono text-slate-400 mb-1">
                    <span>Spatial Width</span>
                    <span className="text-cyan-300">{audioSettings.stereoWidth}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={audioSettings.stereoWidth}
                    onChange={(e) => onUpdateAudio({ stereoWidth: Number(e.target.value) })}
                    className="w-full h-1 bg-slate-800 rounded cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Audio Isochronic Strobe Sync */}
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#101422] border border-slate-800 text-xs font-mono">
              <span className="text-slate-300">
                Isochronic Audio Pulsing (Synchronize audio amplitude with visual strobe frequency)
              </span>
              <button
                onClick={() => {
                  soundEngine.resumeContext();
                  onUpdateAudio({ isochronicPulse: !audioSettings.isochronicPulse });
                }}
                className={`px-3 py-1 rounded border transition-colors cursor-pointer ${
                  audioSettings.isochronicPulse
                    ? 'bg-amber-950 border-amber-400 text-amber-300 font-bold'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
                }`}
              >
                {audioSettings.isochronicPulse ? 'SYNCED TO STROBE' : 'DISABLED'}
              </button>
            </div>
          </div>
        )}

        {/* Tab 5: Session Controller Detailed */}
        {activeTab === 'session' && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono text-slate-400 uppercase">Target Duration:</span>
              {[2, 5, 10, 15].map((m) => (
                <button
                  key={m}
                  onClick={() => setSelectedDurationMin(m)}
                  className={`px-3 py-1.5 text-xs font-mono rounded border transition-colors cursor-pointer ${
                    selectedDurationMin === m
                      ? 'bg-cyan-950 border-cyan-400 text-cyan-300 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {m} Min
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              {!isSessionRunning ? (
                <button
                  onClick={() => onStartSession(selectedDurationMin)}
                  className="px-5 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-semibold text-xs font-mono uppercase tracking-wider rounded-lg transition-all shadow-md shadow-cyan-950 flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Initiate Research Session
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={onPauseResumeSession}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-mono text-xs rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    {sessionStatus === 'paused' ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                    {sessionStatus === 'paused' ? 'Resume' : 'Pause'}
                  </button>
                  <button
                    onClick={onStopSession}
                    className="px-4 py-2 bg-red-950/80 border border-red-800/80 hover:bg-red-900 text-red-200 font-mono text-xs rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5" />
                    Conclude & Survey
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
