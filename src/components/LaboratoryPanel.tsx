import React from 'react';
import { X, Sliders, Cpu, Activity, RefreshCw, BookmarkCheck } from 'lucide-react';
import { ColorPalette, MathParams, ModulationParams, VisualMode } from '../types';

interface LaboratoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  mode: VisualMode;
  onSelectMode: (mode: VisualMode) => void;
  palette: ColorPalette;
  onSelectPalette: (palette: ColorPalette) => void;
  modulation: ModulationParams;
  onUpdateModulation: (params: Partial<ModulationParams>) => void;
  math: MathParams;
  onUpdateMath: (params: Partial<MathParams>) => void;
  onApplyPreset: (presetName: string) => void;
}

export const LaboratoryPanel: React.FC<LaboratoryPanelProps> = ({
  isOpen,
  onClose,
  mode,
  onSelectMode,
  palette,
  onSelectPalette,
  modulation,
  onUpdateModulation,
  math,
  onUpdateMath,
  onApplyPreset,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-xl bg-[#090c15] border-l border-cyan-500/30 shadow-2xl flex flex-col text-slate-200">
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-[#0e1220]">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-cyan-950/60 border border-cyan-500/40 text-cyan-400">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold uppercase font-mono tracking-wider text-white">
              Mathematical Laboratory
            </h2>
            <p className="text-xs text-slate-400">
              Parametric visual synthesis & modulation engine
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          title="Close Laboratory"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Body */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
        {/* Preset Profiles */}
        <div>
          <div className="flex items-center gap-2 mb-2 text-xs font-mono uppercase text-cyan-400 tracking-wider font-semibold">
            <BookmarkCheck className="w-4 h-4" />
            <span>Research Preset Configurations</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              { id: 'deep_relaxation', name: 'Deep Relaxation', tag: 'Alpha-Theta' },
              { id: 'sensory_awakening', name: 'Sensory Flow', tag: 'Perceptual' },
              { id: 'theta_meditation', name: 'Theta Wave', tag: 'Hypnagogic' },
              { id: 'sacred_harmonics', name: 'Harmonic Order', tag: 'Symmetry' },
              { id: 'ganzfeld_serenity', name: 'Ganzfeld Field', tag: 'Homogeneous' },
              { id: 'math_rigor', name: 'Infinite Julia', tag: 'Nonlinear' },
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => onApplyPreset(p.id)}
                className="p-2 rounded-lg bg-[#121626] border border-slate-800 hover:border-cyan-500 text-left transition-all cursor-pointer group"
              >
                <div className="text-[10px] font-mono text-cyan-400/80 group-hover:text-cyan-300">{p.tag}</div>
                <div className="text-xs font-medium text-slate-200 truncate">{p.name}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Formula Inspector */}
        <div className="p-3.5 rounded-lg bg-[#05070d] border border-cyan-500/20 font-mono text-xs">
          <div className="text-[10px] text-cyan-400 uppercase tracking-widest font-bold mb-1 flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5" />
            <span>Active Mathematical Model</span>
          </div>
          {mode === 'fractal' && (
            <div className="space-y-1 text-slate-300">
              <div className="text-cyan-200">z_{'{n+1}'} = z_n² + c, |z| &lt; 2</div>
              <div className="text-[11px] text-slate-400">
                Type: {math.fractalType === 'mandelbrot' ? 'Mandelbrot (z₀=0, c=p)' : `Julia (c = ${math.juliaCr.toFixed(3)} + ${math.juliaCi.toFixed(3)}i)`}
              </div>
              <div className="text-[11px] text-slate-500">
                Smooth Escape: ν = i - log₂(log₂|z|), Iterations: {math.fractalIter}
              </div>
            </div>
          )}
          {mode === 'sacred' && (
            <div className="space-y-1 text-slate-300">
              <div className="text-cyan-200">S(r, θ) = Σ A_k cos(k · N · θ - ωt + φ)</div>
              <div className="text-[11px] text-slate-400">
                Rotational Symmetry N = {math.sacredSymmetry}-fold, Harmonics k = {math.sacredHarmonics}
              </div>
              <div className="text-[11px] text-slate-500">
                Pattern: {math.sacredPattern.replace(/_/g, ' ')}
              </div>
            </div>
          )}
          {mode === 'hypnagogic' && (
            <div className="space-y-1 text-slate-300">
              <div className="text-cyan-200">f(p) = fBm(p + α · fBm(p + β · fBm(p)))</div>
              <div className="text-[11px] text-slate-400">
                Domain Warp Scale: {math.hypnaWarpScale.toFixed(2)}, Octaves: {math.hypnaComplexity}
              </div>
              <div className="text-[11px] text-slate-500">
                Simulating transition phosphenes and hypnagogic dream-drift
              </div>
            </div>
          )}
          {mode === 'perceptual' && (
            <div className="space-y-1 text-slate-300">
              <div className="text-cyan-200">I(x,y,t) = Σ Aᵢ sin(kᵢ · r - ωᵢ t + φᵢ)</div>
              <div className="text-[11px] text-slate-400">
                Spatial Frequency k = {(math.waveFrequency * 10).toFixed(1)} rad/px, Optical Velocity: {(math.opticalFlowSpeed).toFixed(2)}
              </div>
              <div className="text-[11px] text-slate-500">
                Geometry: {math.perceptualType} (Direction: {math.spiralDirection > 0 ? '+CW' : '-CCW'})
              </div>
            </div>
          )}
          {mode === 'manifold' && (
            <div className="space-y-1 text-slate-300">
              <div className="text-cyan-200">dx/dt = σ(y - x), dy/dt = x(ρ - z) - y, dz/dt = xy - βz</div>
              <div className="text-[11px] text-slate-400">
                Nonlinear Attractor (σ=10, ρ=28, β=8/3), Advected Particles: 2,000
              </div>
              <div className="text-[11px] text-slate-500">
                Embedding: Clifford Torus / Lorenz Dynamical Flow
              </div>
            </div>
          )}
          {mode === 'ganzfeld' && (
            <div className="space-y-1 text-slate-300">
              <div className="text-cyan-200">G(x,y,t) = C_palette(ω_drift · t) · (1 + δ · sin(ω_resp · t))</div>
              <div className="text-[11px] text-slate-400">
                Uniformity Index: {(math.ganzfeldUniformity * 100).toFixed(0)}%, Breathing LFO: {(math.ganzfeldBreathingRate * 0.05).toFixed(3)} Hz
              </div>
              <div className="text-[11px] text-slate-500">
                Metzger (1930) Ganzfeld effect — homogenous sensory field
              </div>
            </div>
          )}
        </div>

        {/* Section: Mode-Specific Parameter Controls */}
        <div className="space-y-4">
          <h3 className="text-xs font-mono uppercase text-slate-400 tracking-wider font-semibold border-b border-slate-800 pb-2">
            Mode Parameters ({mode.toUpperCase()})
          </h3>

          {mode === 'fractal' && (
            <div className="space-y-3.5">
              <div className="flex gap-2">
                <button
                  onClick={() => onUpdateMath({ fractalType: 'mandelbrot' })}
                  className={`flex-1 py-1.5 text-xs font-mono rounded border transition-colors ${
                    math.fractalType === 'mandelbrot'
                      ? 'bg-cyan-950 border-cyan-400 text-cyan-300 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-400'
                  }`}
                >
                  Mandelbrot Zoom
                </button>
                <button
                  onClick={() => onUpdateMath({ fractalType: 'julia' })}
                  className={`flex-1 py-1.5 text-xs font-mono rounded border transition-colors ${
                    math.fractalType === 'julia'
                      ? 'bg-cyan-950 border-cyan-400 text-cyan-300 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-400'
                  }`}
                >
                  Julia Set Explorer
                </button>
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span>Zoom Velocity</span>
                  <span className="text-cyan-300">{math.fractalZoomSpeed.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1.5"
                  step="0.05"
                  value={math.fractalZoomSpeed}
                  onChange={(e) => onUpdateMath({ fractalZoomSpeed: Number(e.target.value) })}
                  className="w-full h-1 bg-slate-800 rounded cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span>Iteration Depth (Escape Limit)</span>
                  <span className="text-cyan-300">{math.fractalIter}</span>
                </div>
                <input
                  type="range"
                  min="24"
                  max="120"
                  step="4"
                  value={math.fractalIter}
                  onChange={(e) => onUpdateMath({ fractalIter: Number(e.target.value) })}
                  className="w-full h-1 bg-slate-800 rounded cursor-pointer"
                />
              </div>

              {math.fractalType === 'julia' && (
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <div className="flex justify-between text-xs font-mono mb-1">
                      <span>Real (c_r)</span>
                      <span className="text-cyan-300">{math.juliaCr.toFixed(3)}</span>
                    </div>
                    <input
                      type="range"
                      min="-1.5"
                      max="1.5"
                      step="0.01"
                      value={math.juliaCr}
                      onChange={(e) => onUpdateMath({ juliaCr: Number(e.target.value) })}
                      className="w-full h-1 bg-slate-800 rounded cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-mono mb-1">
                      <span>Imag (c_i)</span>
                      <span className="text-cyan-300">{math.juliaCi.toFixed(3)}</span>
                    </div>
                    <input
                      type="range"
                      min="-1.5"
                      max="1.5"
                      step="0.01"
                      value={math.juliaCi}
                      onChange={(e) => onUpdateMath({ juliaCi: Number(e.target.value) })}
                      className="w-full h-1 bg-slate-800 rounded cursor-pointer"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {mode === 'sacred' && (
            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Pattern Geometry</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['flower_of_life', 'metatron', 'mandala', 'tessellation'] as const).map((pat) => (
                    <button
                      key={pat}
                      onClick={() => onUpdateMath({ sacredPattern: pat })}
                      className={`p-2 text-xs font-mono rounded border capitalize transition-colors ${
                        math.sacredPattern === pat
                          ? 'bg-cyan-950 border-cyan-400 text-cyan-300 font-bold'
                          : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {pat.replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span>Kaleidoscopic Symmetry Count</span>
                  <span className="text-cyan-300">{math.sacredSymmetry}-fold</span>
                </div>
                <input
                  type="range"
                  min="4"
                  max="24"
                  step="2"
                  value={math.sacredSymmetry}
                  onChange={(e) => onUpdateMath({ sacredSymmetry: Number(e.target.value) })}
                  className="w-full h-1 bg-slate-800 rounded cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span>Rotation Velocity</span>
                  <span className="text-cyan-300">{math.sacredRotationSpeed.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1.5"
                  step="0.05"
                  value={math.sacredRotationSpeed}
                  onChange={(e) => onUpdateMath({ sacredRotationSpeed: Number(e.target.value) })}
                  className="w-full h-1 bg-slate-800 rounded cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span>Harmonic Resonance Multiplier</span>
                  <span className="text-cyan-300">{math.sacredHarmonics}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="12"
                  value={math.sacredHarmonics}
                  onChange={(e) => onUpdateMath({ sacredHarmonics: Number(e.target.value) })}
                  className="w-full h-1 bg-slate-800 rounded cursor-pointer"
                />
              </div>
            </div>
          )}

          {mode === 'hypnagogic' && (
            <div className="space-y-3.5">
              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span>Domain Warp Scale</span>
                  <span className="text-cyan-300">{math.hypnaWarpScale.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.4"
                  max="2.5"
                  step="0.05"
                  value={math.hypnaWarpScale}
                  onChange={(e) => onUpdateMath({ hypnaWarpScale: Number(e.target.value) })}
                  className="w-full h-1 bg-slate-800 rounded cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span>Fluid Flow Speed</span>
                  <span className="text-cyan-300">{math.hypnaFlowSpeed.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="1.8"
                  step="0.05"
                  value={math.hypnaFlowSpeed}
                  onChange={(e) => onUpdateMath({ hypnaFlowSpeed: Number(e.target.value) })}
                  className="w-full h-1 bg-slate-800 rounded cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span>Fractal Noise Octaves</span>
                  <span className="text-cyan-300">{math.hypnaComplexity}</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="6"
                  value={math.hypnaComplexity}
                  onChange={(e) => onUpdateMath({ hypnaComplexity: Number(e.target.value) })}
                  className="w-full h-1 bg-slate-800 rounded cursor-pointer"
                />
              </div>
            </div>
          )}

          {mode === 'perceptual' && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-3 gap-2">
                {(['spiral', 'concentric', 'interference'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => onUpdateMath({ perceptualType: t })}
                    className={`p-2 text-xs font-mono rounded border capitalize transition-colors ${
                      math.perceptualType === t
                        ? 'bg-cyan-950 border-cyan-400 text-cyan-300 font-bold'
                        : 'bg-slate-900 border-slate-700 text-slate-400'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span>Spatial Frequency (Rings / Spacing)</span>
                  <span className="text-cyan-300">{math.waveFrequency.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="4.0"
                  step="0.1"
                  value={math.waveFrequency}
                  onChange={(e) => onUpdateMath({ waveFrequency: Number(e.target.value) })}
                  className="w-full h-1 bg-slate-800 rounded cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span>Optical Flow Speed</span>
                  <span className="text-cyan-300">{math.opticalFlowSpeed.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="2.0"
                  step="0.05"
                  value={math.opticalFlowSpeed}
                  onChange={(e) => onUpdateMath({ opticalFlowSpeed: Number(e.target.value) })}
                  className="w-full h-1 bg-slate-800 rounded cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-mono text-slate-300">Spiral Rotation Direction</span>
                <button
                  onClick={() => onUpdateMath({ spiralDirection: math.spiralDirection === 1 ? -1 : 1 })}
                  className="px-3 py-1 bg-slate-800 hover:bg-slate-700 rounded text-xs font-mono text-cyan-300 border border-slate-700 cursor-pointer"
                >
                  {math.spiralDirection === 1 ? 'Clockwise (+CW)' : 'Counter-Clockwise (-CCW)'}
                </button>
              </div>
            </div>
          )}

          {mode === 'manifold' && (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between p-3 rounded bg-[#101422] border border-slate-800">
                <span className="text-xs font-mono text-slate-300">Surface Wireframe Rendering</span>
                <button
                  onClick={() => onUpdateMath({ surfaceWireframe: !math.surfaceWireframe })}
                  className={`px-3 py-1 text-xs font-mono rounded border transition-colors cursor-pointer ${
                    math.surfaceWireframe
                      ? 'bg-cyan-950 border-cyan-400 text-cyan-300 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-400'
                  }`}
                >
                  {math.surfaceWireframe ? 'ENABLED' : 'SOLID'}
                </button>
              </div>

              <div className="p-3 rounded bg-[#101422] border border-slate-800 text-xs font-mono text-slate-400 leading-relaxed">
                3D Recursive Manifold renders an interconnected toroidal topology embedded with a 2,000-particle Lorenz attractor stream. Particle flow follows nonlinear curvature gradients.
              </div>
            </div>
          )}

          {mode === 'ganzfeld' && (
            <div className="space-y-3.5">
              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span>Field Homogeneity (Uniformity)</span>
                  <span className="text-cyan-300">{(math.ganzfeldUniformity * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="1.0"
                  step="0.02"
                  value={math.ganzfeldUniformity}
                  onChange={(e) => onUpdateMath({ ganzfeldUniformity: Number(e.target.value) })}
                  className="w-full h-1 bg-slate-800 rounded cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span>Subtle Breathing Rate (Luminance LFO)</span>
                  <span className="text-cyan-300">{(math.ganzfeldBreathingRate * 0.1).toFixed(2)} Hz</span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="1.5"
                  step="0.05"
                  value={math.ganzfeldBreathingRate}
                  onChange={(e) => onUpdateMath({ ganzfeldBreathingRate: Number(e.target.value) })}
                  className="w-full h-1 bg-slate-800 rounded cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between p-3 rounded bg-[#101422] border border-slate-800">
                <div>
                  <span className="text-xs font-mono text-slate-200 block">Central Fixation Anchor</span>
                  <span className="text-[10px] text-slate-500">Delicate reticle prevents sensory habituation</span>
                </div>
                <button
                  onClick={() => onUpdateMath({ ganzfeldFixationReticle: !math.ganzfeldFixationReticle })}
                  className={`px-3 py-1 text-xs font-mono rounded border transition-colors cursor-pointer ${
                    math.ganzfeldFixationReticle
                      ? 'bg-cyan-950 border-cyan-400 text-cyan-300 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-400'
                  }`}
                >
                  {math.ganzfeldFixationReticle ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Section: Light and Color Modulation */}
        <div className="space-y-4 pt-2">
          <h3 className="text-xs font-mono uppercase text-slate-400 tracking-wider font-semibold border-b border-slate-800 pb-2">
            Light & Color Modulation Engine
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-xs font-mono mb-1">
                <span>Brightness</span>
                <span className="text-cyan-300">{modulation.brightness}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={modulation.brightness}
                onChange={(e) => onUpdateModulation({ brightness: Number(e.target.value) })}
                className="w-full h-1 bg-slate-800 rounded cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono mb-1">
                <span>Contrast</span>
                <span className="text-cyan-300">{modulation.contrast}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={modulation.contrast}
                onChange={(e) => onUpdateModulation({ contrast: Number(e.target.value) })}
                className="w-full h-1 bg-slate-800 rounded cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono mb-1">
                <span>Saturation</span>
                <span className="text-cyan-300">{modulation.saturation}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={modulation.saturation}
                onChange={(e) => onUpdateModulation({ saturation: Number(e.target.value) })}
                className="w-full h-1 bg-slate-800 rounded cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono mb-1">
                <span>Luminance Oscillation</span>
                <span className="text-cyan-300">{modulation.luminanceOscillation}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="80"
                value={modulation.luminanceOscillation}
                onChange={(e) => onUpdateModulation({ luminanceOscillation: Number(e.target.value) })}
                className="w-full h-1 bg-slate-800 rounded cursor-pointer"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-mono mb-1">
              <span>Oscillation Frequency (Safe Bounds: ≤ 1.5 Hz)</span>
              <span className="text-cyan-300">{modulation.oscillationFrequency.toFixed(2)} Hz</span>
            </div>
            <input
              type="range"
              min="0.05"
              max="1.5"
              step="0.05"
              value={modulation.oscillationFrequency}
              onChange={(e) => onUpdateModulation({ oscillationFrequency: Number(e.target.value) })}
              className="w-full h-1 bg-slate-800 rounded cursor-pointer"
            />
          </div>
        </div>

        {/* Section: Stroboscopic & Photic Light Stimulation Engine */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between border-b border-amber-500/40 pb-2">
            <h3 className="text-xs font-mono uppercase text-amber-400 tracking-wider font-semibold flex items-center gap-1.5">
              <span>⚡ Stroboscopic & Photic Light Stimulation</span>
            </h3>
            <button
              onClick={() => {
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
                    enabled: !modulation.strobe?.enabled,
                  },
                });
              }}
              className={`px-3 py-1 text-xs font-mono rounded font-bold border transition-colors cursor-pointer ${
                modulation.strobe?.enabled
                  ? 'bg-amber-500 text-black border-amber-400 shadow-md shadow-amber-950/60'
                  : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
              }`}
            >
              {modulation.strobe?.enabled ? 'STROBE ACTIVE' : 'ENABLE STROBE'}
            </button>
          </div>

          <div className="p-3 rounded-lg bg-amber-950/20 border border-amber-500/30 text-amber-300/90 text-[11px] font-mono leading-relaxed">
            <strong>Photic Driving & Visual Cortex Entrainment:</strong> Stroboscopic light pulses (1–40 Hz) stimulate the visual pathway, eliciting transient geometric phosphenes and subjective perceptual imagery (the Dreamachine effect).
          </div>

          {/* Photic Presets */}
          <div>
            <div className="text-[11px] font-mono text-slate-400 mb-1.5 uppercase">
              Brainwave Band Presets:
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
              {[
                { name: 'Delta', hz: 2.5, desc: 'Deep Rest' },
                { name: 'Theta', hz: 6.0, desc: 'Hypnagogic' },
                { name: 'Alpha', hz: 10.0, desc: 'Alert Calm' },
                { name: 'Beta', hz: 18.0, desc: 'Focus' },
                { name: 'Gamma', hz: 40.0, desc: 'Binding' },
              ].map((p) => (
                <button
                  key={p.name}
                  onClick={() => {
                    onUpdateModulation({
                      strobe: {
                        ...(modulation.strobe || {
                          intensity: 80,
                          waveform: 'square',
                          dutyCycle: 0.5,
                          colorMode: 'white',
                          syncAudioPulse: false,
                        }),
                        enabled: true,
                        frequency: p.hz,
                      },
                    });
                  }}
                  className={`p-1.5 rounded border text-center transition-all cursor-pointer ${
                    modulation.strobe?.enabled && modulation.strobe?.frequency === p.hz
                      ? 'bg-amber-950 border-amber-400 text-amber-300 font-bold'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-mono font-bold">{p.name}</div>
                  <div className="text-[10px] text-amber-400/90">{p.hz} Hz</div>
                </button>
              ))}
            </div>
          </div>

          {/* Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-xs font-mono mb-1">
                <span>Strobe Frequency (1 – 40 Hz)</span>
                <span className="text-amber-400 font-bold">{modulation.strobe?.frequency || 10} Hz</span>
              </div>
              <input
                type="range"
                min="1"
                max="40"
                step="0.5"
                value={modulation.strobe?.frequency || 10}
                onChange={(e) => {
                  onUpdateModulation({
                    strobe: {
                      ...(modulation.strobe || {
                        enabled: true,
                        intensity: 80,
                        waveform: 'square',
                        dutyCycle: 0.5,
                        colorMode: 'white',
                        syncAudioPulse: false,
                      }),
                      frequency: Number(e.target.value),
                    },
                  });
                }}
                className="w-full h-1 bg-slate-800 rounded cursor-pointer accent-amber-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono mb-1">
                <span>Flash Strobe Intensity</span>
                <span className="text-amber-400 font-bold">{modulation.strobe?.intensity ?? 80}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={modulation.strobe?.intensity ?? 80}
                onChange={(e) => {
                  onUpdateModulation({
                    strobe: {
                      ...(modulation.strobe || {
                        enabled: true,
                        frequency: 10,
                        waveform: 'square',
                        dutyCycle: 0.5,
                        colorMode: 'white',
                        syncAudioPulse: false,
                      }),
                      intensity: Number(e.target.value),
                    },
                  });
                }}
                className="w-full h-1 bg-slate-800 rounded cursor-pointer accent-amber-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono mb-1">
                <span>Pulse Duty Cycle (Flash Width)</span>
                <span className="text-amber-400 font-bold">{Math.round((modulation.strobe?.dutyCycle || 0.5) * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="0.9"
                step="0.05"
                value={modulation.strobe?.dutyCycle || 0.5}
                onChange={(e) => {
                  onUpdateModulation({
                    strobe: {
                      ...(modulation.strobe || {
                        enabled: true,
                        frequency: 10,
                        intensity: 80,
                        waveform: 'square',
                        colorMode: 'white',
                        syncAudioPulse: false,
                      }),
                      dutyCycle: Number(e.target.value),
                    },
                  });
                }}
                className="w-full h-1 bg-slate-800 rounded cursor-pointer accent-amber-400"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">Strobe Waveform</label>
              <div className="grid grid-cols-3 gap-1">
                {(['square', 'sine', 'pulse'] as const).map((w) => (
                  <button
                    key={w}
                    onClick={() => {
                      onUpdateModulation({
                        strobe: {
                          ...(modulation.strobe || {
                            enabled: true,
                            frequency: 10,
                            intensity: 80,
                            dutyCycle: 0.5,
                            colorMode: 'white',
                            syncAudioPulse: false,
                          }),
                          waveform: w,
                        },
                      });
                    }}
                    className={`py-1 text-xs font-mono rounded border capitalize transition-colors cursor-pointer ${
                      (modulation.strobe?.waveform || 'square') === w
                        ? 'bg-amber-950 border-amber-400 text-amber-300 font-bold'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1">Strobe Color Mode</label>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { id: 'white', label: 'White Flash' },
                { id: 'color', label: 'Palette Tint' },
                { id: 'inverted', label: 'Invert Flash' },
                { id: 'dark', label: 'Dark Shutter' },
              ].map((cm) => (
                <button
                  key={cm.id}
                  onClick={() => {
                    onUpdateModulation({
                      strobe: {
                        ...(modulation.strobe || {
                          enabled: true,
                          frequency: 10,
                          intensity: 80,
                          waveform: 'square',
                          dutyCycle: 0.5,
                          syncAudioPulse: false,
                        }),
                        colorMode: cm.id as any,
                      },
                    });
                  }}
                  className={`py-1.5 text-xs font-mono rounded border transition-colors cursor-pointer ${
                    (modulation.strobe?.colorMode || 'white') === cm.id
                      ? 'bg-amber-950 border-amber-400 text-amber-300 font-bold'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  {cm.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-slate-800 bg-[#0e1220] flex items-center justify-between text-xs font-mono text-slate-400">
        <span>GLSL Shaders: Precision Highp</span>
        <button
          onClick={onClose}
          className="px-4 py-2 bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/50 text-cyan-300 rounded-lg transition-colors cursor-pointer"
        >
          Return to Experience
        </button>
      </div>
    </div>
  );
};
