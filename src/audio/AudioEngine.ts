import { AudioSettings, AudioType } from '../types';

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private pulseGain: GainNode | null = null;
  private panner: StereoPannerNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private activeGenerators: Array<{ stop: () => void }> = [];
  private pannerInterval: number | null = null;
  private pulseInterval: number | null = null;
  private stopTimeout: number | null = null;

  private currentType: AudioType | null = null;
  private isCurrentlyEnabled: boolean = false;
  private currentVolume: number = 50;

  public init(): AudioContext | null {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }

    if (!this.masterGain && this.ctx) {
      // 1. Master Gain (controls overall volume and mute/unmute fades)
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);

      // 2. Pulse Gain (for Strobe/Isochronic entrainment modulation)
      this.pulseGain = this.ctx.createGain();
      this.pulseGain.gain.setValueAtTime(1.0, this.ctx.currentTime);
      this.masterGain.connect(this.pulseGain);

      // 3. Stereo Panner
      let lastNode: AudioNode = this.pulseGain;
      if (typeof this.ctx.createStereoPanner === 'function') {
        try {
          this.panner = this.ctx.createStereoPanner();
          this.panner.pan.setValueAtTime(0, this.ctx.currentTime);
          this.pulseGain.connect(this.panner);
          lastNode = this.panner;
        } catch {
          // fallback
        }
      }

      // 4. Studio Dynamics Compressor to prevent clipping and deliver rich warmth
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-16, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(10, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(3.5, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.25, this.ctx.currentTime);

      lastNode.connect(this.compressor);
      this.compressor.connect(this.ctx.destination);
    }

    return this.ctx;
  }

  // Guaranteed user gesture unlock
  public async resumeContext(): Promise<AudioContext | null> {
    const ctx = this.init();
    if (ctx && ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch (e) {
        console.warn('AudioContext resume rejected:', e);
      }
    }
    return ctx;
  }

  // Unified settings synchronization
  public sync(settings: AudioSettings, strobeFreq?: number) {
    this.init();
    if (!this.ctx || !this.masterGain) return;

    if (this.stopTimeout) {
      window.clearTimeout(this.stopTimeout);
      this.stopTimeout = null;
    }

    this.currentVolume = settings.volume;

    // Handle Enable / Disable
    if (!settings.enabled) {
      if (this.isCurrentlyEnabled) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
        this.masterGain.gain.linearRampToValueAtTime(0, now + 0.12);
        this.isCurrentlyEnabled = false;

        // Cleanly stop generators after fade completes
        this.stopTimeout = window.setTimeout(() => {
          if (!this.isCurrentlyEnabled) {
            this.stopActiveGenerators();
            this.currentType = null;
          }
        }, 150);
      }
      return;
    }

    // Settings is ENABLED:
    this.isCurrentlyEnabled = true;

    // If context is suspended, ensure it resumes
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    // Check if we need to switch sound type or start generators
    if (this.currentType !== settings.type || this.activeGenerators.length === 0) {
      this.stopActiveGenerators();
      this.startGeneratorFor(settings.type);
      this.currentType = settings.type;
    }

    // Smoothly apply volume without restarting generators!
    const targetGain = Math.max(0.001, (settings.volume / 100) * 0.72);
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(targetGain, now + 0.05);

    // Update Spatial Panning
    this.updateSpatialPanning(settings.spatialLfoRate, settings.stereoWidth / 100);

    // Update Isochronic Pulse Sync
    this.updatePulse(settings.isochronicPulse, strobeFreq || 10);
  }

  private startGeneratorFor(type: AudioType) {
    switch (type) {
      case 'pink':
        this.startPinkNoise();
        break;
      case 'brown':
        this.startBrownNoise();
        break;
      case 'ocean':
        this.startOceanAmbience();
        break;
      case 'drone':
        this.startDrone();
        break;
      case 'harmonic':
        this.startHarmonicTexture();
        break;
    }
  }

  private stopActiveGenerators() {
    this.activeGenerators.forEach((gen) => {
      try {
        gen.stop();
      } catch {}
    });
    this.activeGenerators = [];
  }

  // 1. Procedural Pink Noise with Circular Loop Crossfade
  private startPinkNoise() {
    if (!this.ctx || !this.masterGain) return;
    const duration = 4; // 4 seconds
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(2, bufferSize, this.ctx.sampleRate);
    const crossfadeLen = Math.floor(this.ctx.sampleRate * 0.08); // 80ms crossfade

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.38;
        b6 = white * 0.115926;
      }
      // Apply smooth loop seam crossfade
      for (let i = 0; i < crossfadeLen; i++) {
        const ratio = i / crossfadeLen;
        const tailIdx = bufferSize - crossfadeLen + i;
        const headVal = data[i];
        const tailVal = data[tailIdx];
        data[i] = tailVal * (1 - ratio) + headVal * ratio;
        data[tailIdx] = data[i];
      }
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 5200;

    source.connect(filter);
    filter.connect(this.masterGain);
    source.start(0);

    this.activeGenerators.push({
      stop: () => {
        try { source.stop(); } catch {}
        source.disconnect();
        filter.disconnect();
      },
    });
  }

  // 2. Procedural Brown Noise with Seamless Loop
  private startBrownNoise() {
    if (!this.ctx || !this.masterGain) return;
    const duration = 4;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(2, bufferSize, this.ctx.sampleRate);
    const crossfadeLen = Math.floor(this.ctx.sampleRate * 0.08);

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.028 * white) / 1.028;
        data[i] = lastOut * 4.5;
      }
      for (let i = 0; i < crossfadeLen; i++) {
        const ratio = i / crossfadeLen;
        const tailIdx = bufferSize - crossfadeLen + i;
        const headVal = data[i];
        const tailVal = data[tailIdx];
        data[i] = tailVal * (1 - ratio) + headVal * ratio;
        data[tailIdx] = data[i];
      }
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1350;

    source.connect(filter);
    filter.connect(this.masterGain);
    source.start(0);

    this.activeGenerators.push({
      stop: () => {
        try { source.stop(); } catch {}
        source.disconnect();
        filter.disconnect();
      },
    });
  }

  // 3. Procedural Ocean Ambience (Modulated Tidal Swells)
  private startOceanAmbience() {
    if (!this.ctx || !this.masterGain) return;
    const duration = 4;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(2, bufferSize, this.ctx.sampleRate);
    const crossfadeLen = Math.floor(this.ctx.sampleRate * 0.08);

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.6;
      }
      for (let i = 0; i < crossfadeLen; i++) {
        const ratio = i / crossfadeLen;
        const tailIdx = bufferSize - crossfadeLen + i;
        data[i] = data[tailIdx] * (1 - ratio) + data[i] * ratio;
        data[tailIdx] = data[i];
      }
    }

    const noiseSource = this.ctx.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 850;
    filter.Q.value = 1.4;

    const swellGain = this.ctx.createGain();
    swellGain.gain.value = 0.45;

    // Tidal swell LFO (~0.12 Hz)
    const swellLfo = this.ctx.createOscillator();
    swellLfo.type = 'sine';
    swellLfo.frequency.value = 0.11;

    const swellLfoGain = this.ctx.createGain();
    swellLfoGain.gain.value = 0.32;

    swellLfo.connect(swellLfoGain);
    swellLfoGain.connect(swellGain.gain);

    // Filter frequency sweep LFO (~0.07 Hz)
    const filterLfo = this.ctx.createOscillator();
    filterLfo.type = 'sine';
    filterLfo.frequency.value = 0.07;

    const filterLfoGain = this.ctx.createGain();
    filterLfoGain.gain.value = 450;

    filterLfo.connect(filterLfoGain);
    filterLfoGain.connect(filter.frequency);

    noiseSource.connect(filter);
    filter.connect(swellGain);
    swellGain.connect(this.masterGain);

    noiseSource.start(0);
    swellLfo.start(0);
    filterLfo.start(0);

    this.activeGenerators.push({
      stop: () => {
        try { noiseSource.stop(); } catch {}
        try { swellLfo.stop(); } catch {}
        try { filterLfo.stop(); } catch {}
        noiseSource.disconnect();
        swellLfo.disconnect();
        filterLfo.disconnect();
        swellGain.disconnect();
        filter.disconnect();
      },
    });
  }

  // 4. Procedural Drone (Warm Detuned Analog Oscillators)
  private startDrone() {
    if (!this.ctx || !this.masterGain) return;
    const baseFreq = 73.42; // D2 fundamental
    const ratios = [1.0, 1.003, 1.498, 2.0, 2.004, 3.0];
    const oscs: OscillatorNode[] = [];
    const droneGain = this.ctx.createGain();
    droneGain.gain.value = 0.42;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    filter.Q.value = 1.6;

    ratios.forEach((ratio) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(baseFreq * ratio, this.ctx.currentTime);
      osc.connect(droneGain);
      osc.start(0);
      oscs.push(osc);
    });

    droneGain.connect(filter);
    filter.connect(this.masterGain);

    this.activeGenerators.push({
      stop: () => {
        oscs.forEach((osc) => {
          try { osc.stop(); } catch {}
          osc.disconnect();
        });
        droneGain.disconnect();
        filter.disconnect();
      },
    });
  }

  // 5. Procedural Harmonic Texture (Warm Meditative Evolving Chord)
  private startHarmonicTexture() {
    if (!this.ctx || !this.masterGain) return;
    // D Minor Pentatonic Chord: D2, A2, F3, C4, E4
    const freqs = [73.42, 110.0, 174.61, 261.63, 329.63];
    const oscs: OscillatorNode[] = [];
    const chordGain = this.ctx.createGain();
    chordGain.gain.value = 0.38;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 600;
    filter.Q.value = 1.8;

    const sweepLfo = this.ctx.createOscillator();
    sweepLfo.type = 'sine';
    sweepLfo.frequency.value = 0.05;

    const sweepGain = this.ctx.createGain();
    sweepGain.gain.value = 320;

    sweepLfo.connect(sweepGain);
    sweepGain.connect(filter.frequency);

    freqs.forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      osc.connect(chordGain);
      osc.start(0);
      oscs.push(osc);
    });

    chordGain.connect(filter);
    filter.connect(this.masterGain);
    sweepLfo.start(0);

    this.activeGenerators.push({
      stop: () => {
        oscs.forEach((osc) => {
          try { osc.stop(); } catch {}
          osc.disconnect();
        });
        try { sweepLfo.stop(); } catch {}
        sweepLfo.disconnect();
        chordGain.disconnect();
        filter.disconnect();
      },
    });
  }

  // Spatial Panning LFO
  private updateSpatialPanning(rateHz: number, width: number) {
    if (this.pannerInterval) {
      window.clearInterval(this.pannerInterval);
      this.pannerInterval = null;
    }
    if (!this.panner || width <= 0.01) {
      if (this.panner && this.ctx) {
        this.panner.pan.setValueAtTime(0, this.ctx.currentTime);
      }
      return;
    }

    let phase = 0;
    const intervalMs = 50;
    const dt = intervalMs / 1000;

    this.pannerInterval = window.setInterval(() => {
      if (!this.panner || !this.ctx) return;
      phase += dt * (rateHz * Math.PI * 2);
      const panVal = Math.sin(phase) * width;
      this.panner.pan.setValueAtTime(panVal, this.ctx.currentTime);
    }, intervalMs);
  }

  // Isochronic / Strobe Pulse Modulation
  private updatePulse(enabled: boolean, freqHz: number) {
    if (this.pulseInterval) {
      window.clearInterval(this.pulseInterval);
      this.pulseInterval = null;
    }
    if (!this.pulseGain || !this.ctx) return;

    if (!enabled) {
      this.pulseGain.gain.setValueAtTime(1.0, this.ctx.currentTime);
      return;
    }

    const intervalMs = 25;
    let phase = 0;
    const dt = intervalMs / 1000;

    this.pulseInterval = window.setInterval(() => {
      if (!this.pulseGain || !this.ctx) return;
      phase += dt * (freqHz * Math.PI * 2);
      const pulse = Math.sin(phase) > 0 ? 1.0 : 0.18;
      this.pulseGain.gain.setTargetAtTime(pulse, this.ctx.currentTime, 0.01);
    }, intervalMs);
  }

  // Session-end gentle chime chord
  public playSessionEndChime() {
    this.resumeContext();
    if (!this.ctx) return;

    const freqs = [349.23, 440.0, 523.25, 659.25];
    const now = this.ctx.currentTime;

    freqs.forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.1);

      gain.gain.setValueAtTime(0, now + idx * 0.1);
      gain.gain.linearRampToValueAtTime(0.28, now + idx * 0.1 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.1 + 3.8);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + idx * 0.1);
      osc.stop(now + idx * 0.1 + 4.0);
    });
  }

  public blackout() {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
    }
    this.stopActiveGenerators();
    this.isCurrentlyEnabled = false;
    this.currentType = null;
    if (this.pannerInterval) {
      window.clearInterval(this.pannerInterval);
      this.pannerInterval = null;
    }
    if (this.pulseInterval) {
      window.clearInterval(this.pulseInterval);
      this.pulseInterval = null;
    }
  }

  public dispose() {
    this.blackout();
    if (this.ctx && this.ctx.state !== 'closed') {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const soundEngine = new AudioEngine();
