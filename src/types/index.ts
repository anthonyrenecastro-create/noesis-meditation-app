export type VisualMode = 
  | 'fractal'     // Mode A — Fractal Immersion
  | 'sacred'      // Mode B — Sacred Geometry
  | 'hypnagogic'  // Mode C — Hypnagogic Visuals
  | 'perceptual'  // Mode D — Perceptual Motion & Wave Interference
  | 'manifold'    // Mode E — Recursive 3D Manifold
  | 'ganzfeld';   // Mode F — Ganzfeld-Inspired Environment

export type ColorPalette = 
  | 'cosmic' 
  | 'bioluminescent' 
  | 'infrared' 
  | 'monochrome' 
  | 'twilight' 
  | 'aurora' 
  | 'solaris' 
  | 'ganzfeld-warm';

export interface StrobeSettings {
  enabled: boolean;
  frequency: number;          // 1 - 40 Hz
  intensity: number;          // 0 - 100%
  waveform: 'square' | 'sine' | 'pulse';
  dutyCycle: number;          // 0.1 - 0.9 (10% - 90%)
  colorMode: 'white' | 'color' | 'inverted' | 'dark';
  syncAudioPulse: boolean;    // pulse audio in sync with strobe frequency
}

export interface ModulationParams {
  brightness: number;          // 0 - 100
  contrast: number;            // 0 - 100
  saturation: number;          // 0 - 100
  colorTransitionDuration: number; // 2 - 30 seconds
  luminanceOscillation: number;// 0 - 100%
  oscillationFrequency: number;// 0.05 - 1.5 Hz
  reducedMotion: boolean;      // clamps velocities and contrast
  speedMultiplier: number;     // 0.1 - 2.0
  strobe: StrobeSettings;      // Stroboscopic / Flashing light effect
}

export interface MathParams {
  // Mode A: Fractal
  fractalZoomSpeed: number;
  fractalIter: number;
  juliaCr: number;
  juliaCi: number;
  fractalType: 'mandelbrot' | 'julia';
  
  // Mode B: Sacred
  sacredSymmetry: number;       // 4 to 24
  sacredPattern: 'flower_of_life' | 'metatron' | 'mandala' | 'tessellation';
  sacredRotationSpeed: number;
  sacredHarmonics: number;
  
  // Mode C: Hypnagogic
  hypnaWarpScale: number;
  hypnaFlowSpeed: number;
  hypnaComplexity: number;
  
  // Mode D: Perceptual Motion
  perceptualType: 'spiral' | 'concentric' | 'interference';
  waveFrequency: number;
  waveAmplitude: number;
  spiralDirection: 1 | -1;
  opticalFlowSpeed: number;
  
  // Mode E: Manifold (3D)
  manifoldTopology: 'clifford' | 'lorenz' | 'torus_knot' | 'klein';
  particleCount: number;
  surfaceWireframe: boolean;
  manifoldCurvature: number;
  
  // Mode F: Ganzfeld
  ganzfeldHueShiftRate: number;
  ganzfeldUniformity: number;
  ganzfeldFixationReticle: boolean;
  ganzfeldBreathingRate: number;
}

export type AudioType = 'pink' | 'brown' | 'ocean' | 'drone' | 'harmonic';

export interface AudioSettings {
  enabled: boolean;
  type: AudioType;
  volume: number;       // 0 - 100
  stereoWidth: number;  // 0 - 100
  spatialLfoRate: number; // 0.02 - 0.5 Hz
  sessionEndChime: boolean;
  isochronicPulse: boolean; // pulse sound with strobe frequency
}

export type SessionStatus = 'idle' | 'pre_survey' | 'active' | 'paused' | 'post_survey' | 'completed';

export interface PreSurveyData {
  baselineRelaxation: number;   // 1 to 10
  baselineEnergy: number;       // 1 to 10
  baselineFocus: number;        // 1 to 10
  intent: string;
}

export interface PostSurveyData {
  postRelaxation: number;       // 1 to 10
  postAbsorption: number;       // 1 to 10
  emotionalValence: 'deeply_calm' | 'grounded' | 'introspective' | 'energized' | 'neutral' | 'restless';
  timeDistortion: 'much_slower' | 'slower' | 'accurate' | 'faster' | 'much_faster';
  subjectiveObservations: string;
}

export interface SessionRecord {
  id: string;
  timestamp: number;
  durationSec: number;
  targetDurationSec: number;
  visualMode: VisualMode;
  colorPalette: ColorPalette;
  motionIntensity: number;
  contrast: number;
  brightness: number;
  reducedMotion: boolean;
  strobeFrequency?: number;
  audioType: AudioType | 'muted';
  preSurvey: PreSurveyData;
  postSurvey: PostSurveyData;
}
