import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Shield,
  Sliders,
  Compass,
  Crown,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
  Zap,
  Play,
  Pause,
  Layers,
  Sparkles,
} from 'lucide-react';

import {
  AudioSettings,
  ColorPalette,
  MathParams,
  ModulationParams,
  PostSurveyData,
  PreSurveyData,
  SessionRecord,
  SessionStatus,
  VisualMode,
} from './types';
import { soundEngine } from './audio/AudioEngine';
import { VisualEngine } from './engine/VisualEngine';
import { CinemaDock } from './components/CinemaDock';
import { LaboratoryPanel } from './components/LaboratoryPanel';
import { ResearchDashboard } from './components/ResearchDashboard';
import { SafetyModal } from './components/SafetyModal';
import { PreSessionModal } from './components/PreSessionModal';
import { PostSessionModal } from './components/PostSessionModal';
import { PaywallModal } from './components/PaywallModal';
import { useSubscription } from './billing/useSubscription';

const INITIAL_MODULATION: ModulationParams = {
  brightness: 50,
  contrast: 48,
  saturation: 52,
  colorTransitionDuration: 12,
  luminanceOscillation: 0,
  oscillationFrequency: 0.1,
  reducedMotion: false,
  speedMultiplier: 0.65,
  strobe: {
    enabled: false,
    frequency: 10,
    intensity: 80,
    waveform: 'square',
    dutyCycle: 0.5,
    colorMode: 'white',
    syncAudioPulse: false,
  },
};

const INITIAL_MATH: MathParams = {
  // Mode A: Fractal
  fractalZoomSpeed: 0.45,
  fractalIter: 64,
  juliaCr: -0.7,
  juliaCi: 0.27015,
  fractalType: 'mandelbrot',

  // Mode B: Sacred
  sacredSymmetry: 8,
  sacredPattern: 'flower_of_life',
  sacredRotationSpeed: 0.35,
  sacredHarmonics: 3,

  // Mode C: Hypnagogic
  hypnaWarpScale: 1.1,
  hypnaFlowSpeed: 0.5,
  hypnaComplexity: 4,

  // Mode D: Perceptual
  perceptualType: 'spiral',
  waveFrequency: 1.8,
  waveAmplitude: 0.75,
  spiralDirection: 1,
  opticalFlowSpeed: 0.65,

  // Mode E: Manifold (3D)
  manifoldTopology: 'clifford',
  particleCount: 2000,
  surfaceWireframe: true,
  manifoldCurvature: 1.0,

  // Mode F: Ganzfeld
  ganzfeldHueShiftRate: 0.2,
  ganzfeldUniformity: 0.82,
  ganzfeldFixationReticle: true,
  ganzfeldBreathingRate: 0.8,
};

const INITIAL_AUDIO: AudioSettings = {
  enabled: false,
  type: 'pink',
  volume: 50,
  stereoWidth: 50,
  spatialLfoRate: 0.08,
  sessionEndChime: true,
  isochronicPulse: false,
};

export default function App() {
  // Navigation & Modals
  const [activeView, setActiveView] = useState<'experience' | 'laboratory' | 'research'>('experience');
  const [isLaboratoryOpen, setIsLaboratoryOpen] = useState(false);
  const [isResearchOpen, setIsResearchOpen] = useState(false);
  const [isSafetyOpen, setIsSafetyOpen] = useState(false);
  const [isPaywallOpen, setIsPaywallOpen] = useState(false);
  // Google Play subscription (Digital Goods API). In the Android app this
  // gates entry; on the open web the API is absent and the app runs ungated.
  const sub = useSubscription();
  const [hasAcceptedSafety, setHasAcceptedSafety] = useState(() => {
    return localStorage.getItem('noesis_safety_accepted') === 'true';
  });

  // Visual & Sound Parameters
  const [mode, setMode] = useState<VisualMode>('sacred');
  const [palette, setPalette] = useState<ColorPalette>('cosmic');
  const [modulation, setModulation] = useState<ModulationParams>(INITIAL_MODULATION);
  const [mathParams, setMathParams] = useState<MathParams>(INITIAL_MATH);
  const [audioSettings, setAudioSettings] = useState<AudioSettings>(INITIAL_AUDIO);

  // Safety & Screen Controls
  const [isBlackout, setIsBlackout] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fps, setFps] = useState(60);

  // Session State
  const [sessionStatus, setSessionStatus] = useState<SessionStatus>('idle');
  const [targetDurationSec, setTargetDurationSec] = useState(300); // 5 min default
  const [pendingDurationMin, setPendingDurationMin] = useState(5);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isPreSurveyOpen, setIsPreSurveyOpen] = useState(false);
  const [isPostSurveyOpen, setIsPostSurveyOpen] = useState(false);
  const [currentPreSurvey, setCurrentPreSurvey] = useState<PreSurveyData | null>(null);

  // Session Records in LocalStorage
  const [sessions, setSessions] = useState<SessionRecord[]>(() => {
    try {
      const saved = localStorage.getItem('noesis_sessions');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Save sessions to storage
  useEffect(() => {
    try {
      localStorage.setItem('noesis_sessions', JSON.stringify(sessions));
    } catch (e) {
      console.error('Failed to save sessions:', e);
    }
  }, [sessions]);

  // Unlock AudioContext on first user interaction anywhere in the window
  useEffect(() => {
    const unlock = () => {
      soundEngine.resumeContext();
    };
    window.addEventListener('click', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    window.addEventListener('touchstart', unlock, { once: true });
    return () => {
      window.removeEventListener('click', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('touchstart', unlock);
    };
  }, []);

  // Audio Engine synchronization
  useEffect(() => {
    if (isBlackout) {
      soundEngine.blackout();
    } else {
      soundEngine.sync(
        audioSettings,
        modulation.strobe?.enabled ? modulation.strobe.frequency : undefined
      );
    }
  }, [audioSettings, modulation.strobe?.enabled, modulation.strobe?.frequency, isBlackout]);

  // Automatic pause when tab loses focus (Safety Requirement!)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && sessionStatus === 'active') {
        setSessionStatus('paused');
      }
    };
    const handleBlur = () => {
      if (sessionStatus === 'active') {
        setSessionStatus('paused');
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
    };
  }, [sessionStatus]);

  // Global Keyboard Shortcuts (Esc = Blackout, Space = Pause/Resume, F = Fullscreen)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger when typing in inputs/textareas
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (e.key === 'Escape') {
        setIsBlackout((prev) => !prev);
      } else if (e.code === 'Space') {
        e.preventDefault();
        if (sessionStatus === 'active') {
          setSessionStatus('paused');
        } else if (sessionStatus === 'paused') {
          setSessionStatus('active');
        }
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sessionStatus]);

  // Session Timer Tick
  useEffect(() => {
    let interval: number;
    if (sessionStatus === 'active') {
      interval = window.setInterval(() => {
        setElapsedSec((prev) => {
          const next = prev + 1;
          if (next >= targetDurationSec) {
            // Play gentle end chime if enabled
            if (audioSettings.sessionEndChime) {
              soundEngine.playSessionEndChime();
            }
            setSessionStatus('post_survey');
            setIsPostSurveyOpen(true);
            return targetDurationSec;
          }
          return next;
        });
      }, 1000);
    }

    return () => window.clearInterval(interval);
  }, [sessionStatus, targetDurationSec, audioSettings.sessionEndChime]);

  // Fullscreen Handler
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
        setIsFullscreen(false);
      }
    }
  };

  // Session Lifecycle Actions
  const handleInitiateSession = (durationMin: number) => {
    setPendingDurationMin(durationMin);
    setIsPreSurveyOpen(true);
  };

  const handlePreSurveyProceed = (surveyData: PreSurveyData) => {
    setCurrentPreSurvey(surveyData);
    setIsPreSurveyOpen(false);
    setTargetDurationSec(pendingDurationMin * 60);
    setElapsedSec(0);
    setSessionStatus('active');
  };

  const handlePauseResumeSession = () => {
    if (sessionStatus === 'active') {
      setSessionStatus('paused');
    } else if (sessionStatus === 'paused') {
      setSessionStatus('active');
    }
  };

  const handleStopSession = () => {
    setSessionStatus('post_survey');
    setIsPostSurveyOpen(true);
  };

  const handlePostSurveySave = (postData: PostSurveyData) => {
    setIsPostSurveyOpen(false);

    if (currentPreSurvey) {
      const newRecord: SessionRecord = {
        id: `sess-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
        timestamp: Date.now(),
        durationSec: elapsedSec,
        targetDurationSec,
        visualMode: mode,
        colorPalette: palette,
        motionIntensity: modulation.reducedMotion ? 0.2 : modulation.speedMultiplier,
        contrast: modulation.contrast,
        brightness: modulation.brightness,
        reducedMotion: modulation.reducedMotion,
        strobeFrequency: modulation.strobe?.enabled ? modulation.strobe.frequency : undefined,
        audioType: audioSettings.enabled ? audioSettings.type : 'muted',
        preSurvey: currentPreSurvey,
        postSurvey: postData,
      };

      setSessions((prev) => [newRecord, ...prev]);
    }

    setSessionStatus('idle');
    setElapsedSec(0);
    setCurrentPreSurvey(null);
  };

  // Presets Application
  const handleApplyPreset = (presetId: string) => {
    if (presetId === 'deep_relaxation') {
      setMode('ganzfeld');
      setPalette('ganzfeld-warm');
      setModulation({
        ...modulation,
        brightness: 45,
        contrast: 40,
        saturation: 45,
        speedMultiplier: 0.35,
        luminanceOscillation: 15,
        oscillationFrequency: 0.08,
      });
      setAudioSettings({ ...audioSettings, enabled: true, type: 'ocean', volume: 35 });
    } else if (presetId === 'sensory_awakening') {
      setMode('perceptual');
      setPalette('bioluminescent');
      setMathParams({ ...mathParams, perceptualType: 'interference', waveFrequency: 2.2, opticalFlowSpeed: 0.8 });
      setModulation({ ...modulation, brightness: 55, contrast: 60, speedMultiplier: 0.8 });
      setAudioSettings({ ...audioSettings, enabled: true, type: 'harmonic', volume: 40 });
    } else if (presetId === 'theta_meditation') {
      setMode('hypnagogic');
      setPalette('twilight');
      setMathParams({ ...mathParams, hypnaWarpScale: 1.4, hypnaFlowSpeed: 0.45 });
      setModulation({ ...modulation, brightness: 48, contrast: 48, speedMultiplier: 0.45 });
      setAudioSettings({ ...audioSettings, enabled: true, type: 'drone', volume: 38 });
    } else if (presetId === 'sacred_harmonics') {
      setMode('sacred');
      setPalette('cosmic');
      setMathParams({ ...mathParams, sacredPattern: 'flower_of_life', sacredSymmetry: 12, sacredRotationSpeed: 0.4 });
      setModulation({ ...modulation, brightness: 52, contrast: 55, speedMultiplier: 0.5 });
      setAudioSettings({ ...audioSettings, enabled: true, type: 'pink', volume: 30 });
    } else if (presetId === 'ganzfeld_serenity') {
      setMode('ganzfeld');
      setPalette('ganzfeld-warm');
      setMathParams({ ...mathParams, ganzfeldUniformity: 0.96, ganzfeldFixationReticle: false, ganzfeldBreathingRate: 0.5 });
      setModulation({ ...modulation, brightness: 42, contrast: 35, speedMultiplier: 0.25 });
    } else if (presetId === 'math_rigor') {
      setMode('fractal');
      setPalette('cosmic');
      setMathParams({ ...mathParams, fractalType: 'julia', fractalIter: 96, juliaCr: -0.7269, juliaCi: 0.1889 });
      setModulation({ ...modulation, brightness: 55, contrast: 58, speedMultiplier: 0.7 });
    }
  };

  const handleSafetyAcknowledge = () => {
    setHasAcceptedSafety(true);
    localStorage.setItem('noesis_safety_accepted', 'true');
  };

  // Hard gate (Android app only): render no app UI until the
  // subscription check resolves, and none at all while there is no
  // active subscription. 'premium' and 'unavailable' (open web) fall
  // through to the full app below. The safety modal still gates first
  // session use once the app itself is entered.
  if (sub.status === 'loading') {
    return (
      <div className="relative w-screen h-screen overflow-hidden bg-[#08090d] text-slate-100 flex items-center justify-center">
        <p className="text-sm font-mono text-cyan-400 tracking-wider">
          Checking subscription…
        </p>
      </div>
    );
  }
  if (sub.status === 'free') {
    return (
      <div className="relative w-screen h-screen overflow-hidden bg-[#08090d]">
        <PaywallModal
          isOpen
          blocking
          onClose={() => {}}
          sub={sub}
        />
      </div>
    );
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black text-slate-100 select-none font-sans">
      {/* 1. Core Visual Engine (Three.js WebGL & GLSL Shaders) */}
      <VisualEngine
        mode={mode}
        palette={palette}
        modulation={modulation}
        math={mathParams}
        isBlackout={isBlackout}
        isPaused={sessionStatus === 'paused'}
        onFpsUpdate={setFps}
      />

      {/* 2. Top Spec & Telemetry Header (Minimal, Non-obstructive) */}
      <header className="absolute top-0 inset-x-0 z-30 p-3 sm:p-4 flex items-center justify-between pointer-events-none">
        {/* Brand & Mode Indicator */}
        <div className="flex items-center gap-3 pointer-events-auto bg-[#0a0d17]/85 border border-slate-800/80 rounded-xl px-3.5 py-1.5 shadow-xl backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400" />
            <h1 className="text-xs sm:text-sm font-bold font-mono tracking-wider text-white">
              NOESIS
            </h1>
            <span className="text-[10px] font-mono text-cyan-400/80 px-1.5 py-0.5 rounded bg-cyan-950 border border-cyan-800 hidden md:inline">
              v1.0 RESEARCH
            </span>
          </div>

          <div className="h-3 w-px bg-slate-700 hidden sm:block" />

          {/* Active Mode Tag */}
          <div className="text-[11px] font-mono text-slate-300 hidden sm:flex items-center gap-1.5">
            <span className="text-slate-500 uppercase">Mode:</span>
            <span className="text-cyan-300 font-medium capitalize">{mode}</span>
          </div>

          <div className="h-3 w-px bg-slate-700 hidden lg:block" />

          {/* Telemetry (FPS / Engine) */}
          <div className="text-[10px] font-mono text-slate-400 hidden lg:flex items-center gap-2">
            <span>{fps} FPS</span>
            <span>•</span>
            <span className="uppercase">{palette}</span>
            {modulation.strobe?.enabled && (
              <>
                <span>•</span>
                <span className="text-amber-400 font-bold">STROBE {modulation.strobe.frequency}Hz</span>
              </>
            )}
          </div>
        </div>

        {/* Top Right Quick Actions */}
        <div className="flex items-center gap-2 pointer-events-auto">
          {/* Quick Strobe Toggle in Top Bar */}
          <button
            onClick={() =>
              setModulation((prev) => ({
                ...prev,
                strobe: {
                  ...(prev.strobe || {
                    frequency: 10,
                    intensity: 80,
                    waveform: 'square',
                    dutyCycle: 0.5,
                    colorMode: 'white',
                    syncAudioPulse: false,
                  }),
                  enabled: !prev.strobe?.enabled,
                },
              }))
            }
            className={`px-2.5 py-1.5 text-xs font-mono font-bold uppercase rounded-lg border transition-all flex items-center gap-1 cursor-pointer ${
              modulation.strobe?.enabled
                ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-md shadow-amber-950/60'
                : 'bg-[#0a0d17]/80 border-slate-800 text-slate-400 hover:text-amber-300'
            }`}
            title="Toggle Stroboscopic / Flashing Light (1-40 Hz)"
          >
            <span>⚡ STROBE {modulation.strobe?.enabled ? `${modulation.strobe.frequency}Hz` : 'OFF'}</span>
          </button>

          {/* Audio Mute Quick Button */}
          <button
            onClick={() => {
              soundEngine.resumeContext();
              setAudioSettings((prev) => ({ ...prev, enabled: !prev.enabled }));
            }}
            className={`px-2.5 py-1.5 rounded-lg border transition-all flex items-center gap-1.5 cursor-pointer ${
              audioSettings.enabled
                ? 'bg-cyan-950/90 border-cyan-500 text-cyan-300 shadow-sm shadow-cyan-950'
                : 'bg-[#0a0d17]/80 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
            title={audioSettings.enabled ? `Mute Audio (${audioSettings.type.toUpperCase()} - ${audioSettings.volume}%)` : 'Unmute Soundscape'}
          >
            {audioSettings.enabled ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4" />}
            <span className="text-xs font-mono uppercase font-semibold hidden md:inline">
              {audioSettings.enabled ? `${audioSettings.type}` : 'MUTED'}
            </span>
          </button>

          {/* Emergency Blackout Button (Top accessible) */}
          <button
            onClick={() => setIsBlackout(!isBlackout)}
            className={`px-3 py-1.5 text-xs font-mono font-bold uppercase rounded-lg border transition-all flex items-center gap-1.5 cursor-pointer ${
              isBlackout
                ? 'bg-red-600 border-red-400 text-white shadow-lg shadow-red-950'
                : 'bg-red-950/70 border-red-700/60 text-red-300 hover:bg-red-900 hover:text-white'
            }`}
            title="Instant Blackout (Press Esc)"
          >
            <Zap className="w-3.5 h-3.5 text-red-400" />
            <span className="hidden sm:inline">{isBlackout ? 'RESTORE' : 'BLACKOUT'}</span>
          </button>

          {/* Fullscreen Toggle */}
          <button
            onClick={toggleFullscreen}
            className="p-2 bg-[#0a0d17]/80 border border-slate-800 hover:border-slate-700 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Toggle Fullscreen (F)"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Subscription / Premium Button */}
          <button
            onClick={() => setIsPaywallOpen(true)}
            className="p-2 bg-[#0a0d17]/80 border border-slate-800 hover:border-cyan-500 rounded-lg text-cyan-400 hover:text-white transition-colors cursor-pointer"
            title="Subscription — NOESIS Premium"
          >
            <Crown className="w-4 h-4" />
          </button>

          {/* Safety Notice Button */}
          <button
            onClick={() => setIsSafetyOpen(true)}
            className="p-2 bg-[#0a0d17]/80 border border-slate-800 hover:border-cyan-500 rounded-lg text-cyan-400 hover:text-white transition-colors cursor-pointer"
            title="Safety & Neurological Guidelines"
          >
            <Shield className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* 3. Blackout Overlay (If active) */}
      {isBlackout && (
        <div className="absolute inset-0 z-50 bg-black flex flex-col items-center justify-center p-6 text-center select-none">
          <div className="max-w-md space-y-4">
            <div className="w-12 h-12 rounded-full border border-red-500/40 bg-red-950/30 flex items-center justify-center mx-auto text-red-400">
              <Zap className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold font-mono tracking-widest text-white uppercase">
              EMERGENCY BLACKOUT ACTIVE
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              All visual generation and procedural audio streams have been halted immediately.
              Take a few moments to rest your eyes in neutral darkness.
            </p>
            <button
              onClick={() => setIsBlackout(false)}
              className="px-6 py-2.5 bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-mono text-xs uppercase tracking-wider font-bold rounded-lg transition-all shadow-lg shadow-red-950 cursor-pointer"
            >
              Resume Visual Engine (Esc)
            </button>
          </div>
        </div>
      )}

      {/* 4. Collapsible Bottom Dock (Zero viewport occlusion!) */}
      {!isBlackout && (
        <CinemaDock
          mode={mode}
          onSelectMode={setMode}
          palette={palette}
          onSelectPalette={setPalette}
          modulation={modulation}
          onUpdateModulation={(params) => setModulation((prev) => ({ ...prev, ...params }))}
          audioSettings={audioSettings}
          onUpdateAudio={(settings) => setAudioSettings((prev) => ({ ...prev, ...settings }))}
          sessionStatus={sessionStatus}
          elapsedSec={elapsedSec}
          targetDurationSec={targetDurationSec}
          onStartSession={handleInitiateSession}
          onPauseResumeSession={handlePauseResumeSession}
          onStopSession={handleStopSession}
          isBlackout={isBlackout}
          onToggleBlackout={() => setIsBlackout(!isBlackout)}
          onOpenLaboratory={() => setIsLaboratoryOpen(true)}
          onOpenResearch={() => setIsResearchOpen(true)}
          onOpenSafety={() => setIsSafetyOpen(true)}
        />
      )}

      {/* 5. Laboratory Sliding Side Panel */}
      <LaboratoryPanel
        isOpen={isLaboratoryOpen}
        onClose={() => setIsLaboratoryOpen(false)}
        mode={mode}
        onSelectMode={setMode}
        palette={palette}
        onSelectPalette={setPalette}
        modulation={modulation}
        onUpdateModulation={(params) => setModulation((prev) => ({ ...prev, ...params }))}
        math={mathParams}
        onUpdateMath={(params) => setMathParams((prev) => ({ ...prev, ...params }))}
        onApplyPreset={handleApplyPreset}
      />

      {/* 6. Research & Subjective Records Dashboard Modal */}
      <ResearchDashboard
        isOpen={isResearchOpen}
        onClose={() => setIsResearchOpen(false)}
        sessions={sessions}
        onClearSessions={() => setSessions([])}
      />

      {/* 7. Safety Agreement & Guidelines Modal */}
      <SafetyModal
        isOpen={isSafetyOpen || !hasAcceptedSafety}
        isFirstTime={!hasAcceptedSafety}
        onClose={() => setIsSafetyOpen(false)}
        onAcknowledge={handleSafetyAcknowledge}
      />

      {/* 8. Pre-Session Baseline Survey Modal */}
      <PreSessionModal
        isOpen={isPreSurveyOpen}
        targetDurationMin={pendingDurationMin}
        onCancel={() => setIsPreSurveyOpen(false)}
        onProceed={handlePreSurveyProceed}
      />

      {/* 9. Post-Session Subjective Report Modal */}
      <PostSessionModal
        isOpen={isPostSurveyOpen}
        actualDurationSec={elapsedSec}
        onSave={handlePostSurveySave}
      />

      {/* 10. Google Play Premium Paywall (info/purchase sheet; the hard
          gate for unsubscribed Android users renders earlier) */}
      <PaywallModal
        isOpen={isPaywallOpen}
        onClose={() => setIsPaywallOpen(false)}
        sub={sub}
      />
    </div>
  );
}
