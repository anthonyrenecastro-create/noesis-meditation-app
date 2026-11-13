import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ColorPalette, MathParams, ModulationParams, VisualMode } from '../types';
import { fragmentShader, vertexShader } from './shaders';

interface VisualEngineProps {
  mode: VisualMode;
  palette: ColorPalette;
  modulation: ModulationParams;
  math: MathParams;
  isBlackout: boolean;
  isPaused: boolean;
  onFpsUpdate?: (fps: number) => void;
}

const PALETTE_MAP: Record<ColorPalette, number> = {
  cosmic: 0,
  bioluminescent: 1,
  infrared: 2,
  monochrome: 3,
  twilight: 4,
  aurora: 5,
  solaris: 6,
  'ganzfeld-warm': 7,
};

const MODE_MAP: Record<VisualMode, number> = {
  fractal: 0,
  sacred: 1,
  hypnagogic: 2,
  perceptual: 3,
  manifold: 99, // handled via 3D scene
  ganzfeld: 4,
};

export const VisualEngine: React.FC<VisualEngineProps> = ({
  mode,
  palette,
  modulation,
  math,
  isBlackout,
  isPaused,
  onFpsUpdate,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Keep props in refs for animation loop access without recreation
  const propsRef = useRef({
    mode,
    palette,
    modulation,
    math,
    isBlackout,
    isPaused,
  });
  propsRef.current = { mode, palette, modulation, math, isBlackout, isPaused };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Detect software WebGL
    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return false;
      }
    })();

    // 2. Setup Three.js Renderer
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    container.appendChild(renderer.domElement);

    // 3. Orthographic Scene for 2D Shaders (Modes A, B, C, D, F)
    const orthoCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const orthoScene = new THREE.Scene();

    const shaderUniforms = {
      u_time: { value: 0 },
      u_resolution: { value: new THREE.Vector2(width, height) },
      u_mode: { value: MODE_MAP[propsRef.current.mode] },
      u_palette: { value: PALETTE_MAP[propsRef.current.palette] },
      u_brightness: { value: propsRef.current.modulation.brightness / 50 },
      u_contrast: { value: propsRef.current.modulation.contrast / 50 },
      u_saturation: { value: propsRef.current.modulation.saturation / 50 },
      u_luminanceOsc: { value: propsRef.current.modulation.luminanceOscillation / 100 },
      u_oscFreq: { value: propsRef.current.modulation.oscillationFrequency },
      u_blackout: { value: propsRef.current.isBlackout ? 1.0 : 0.0 },
      u_reducedMotion: { value: propsRef.current.modulation.reducedMotion ? 1.0 : 0.0 },

      // Stroboscopic / Flashing Light Uniforms
      u_strobeEnabled: { value: propsRef.current.modulation.strobe?.enabled ? 1.0 : 0.0 },
      u_strobeFreq: { value: propsRef.current.modulation.strobe?.frequency || 10.0 },
      u_strobeIntensity: { value: (propsRef.current.modulation.strobe?.intensity || 0) / 100 },
      u_strobeWaveform: {
        value: propsRef.current.modulation.strobe?.waveform === 'square' ? 0 :
               propsRef.current.modulation.strobe?.waveform === 'sine' ? 1 : 2
      },
      u_strobeDuty: { value: propsRef.current.modulation.strobe?.dutyCycle || 0.5 },
      u_strobeColorMode: {
        value: propsRef.current.modulation.strobe?.colorMode === 'white' ? 0 :
               propsRef.current.modulation.strobe?.colorMode === 'color' ? 1 :
               propsRef.current.modulation.strobe?.colorMode === 'inverted' ? 2 : 3
      },

      // Math
      u_fractalZoom: { value: 0 },
      u_fractalIter: { value: propsRef.current.math.fractalIter },
      u_juliaC: { value: new THREE.Vector2(propsRef.current.math.juliaCr, propsRef.current.math.juliaCi) },
      u_fractalType: { value: propsRef.current.math.fractalType === 'mandelbrot' ? 0 : 1 },

      u_sacredSymmetry: { value: propsRef.current.math.sacredSymmetry },
      u_sacredPattern: {
        value: propsRef.current.math.sacredPattern === 'flower_of_life' ? 0 :
               propsRef.current.math.sacredPattern === 'metatron' ? 1 :
               propsRef.current.math.sacredPattern === 'mandala' ? 2 : 3
      },
      u_sacredRotation: { value: propsRef.current.math.sacredRotationSpeed },
      u_sacredHarmonics: { value: propsRef.current.math.sacredHarmonics },

      u_hypnaWarp: { value: propsRef.current.math.hypnaWarpScale },
      u_hypnaSpeed: { value: propsRef.current.math.hypnaFlowSpeed },
      u_hypnaComplexity: { value: propsRef.current.math.hypnaComplexity },

      u_perceptualType: {
        value: propsRef.current.math.perceptualType === 'spiral' ? 0 :
               propsRef.current.math.perceptualType === 'concentric' ? 1 : 2
      },
      u_waveFreq: { value: propsRef.current.math.waveFrequency },
      u_waveAmp: { value: propsRef.current.math.waveAmplitude },
      u_spiralDir: { value: propsRef.current.math.spiralDirection },
      u_opticalSpeed: { value: propsRef.current.math.opticalFlowSpeed },

      u_ganzUniformity: { value: propsRef.current.math.ganzfeldUniformity },
      u_ganzFixation: { value: propsRef.current.math.ganzfeldFixationReticle ? 1.0 : 0.0 },
      u_ganzBreathing: { value: propsRef.current.math.ganzfeldBreathingRate },
    };

    const quadGeo = new THREE.PlaneGeometry(2, 2);
    const quadMat = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: shaderUniforms,
      depthTest: false,
      depthWrite: false,
    });
    const quadMesh = new THREE.Mesh(quadGeo, quadMat);
    orthoScene.add(quadMesh);

    // 4. Perspective 3D Scene for Mode E (Recursive Manifold & Particle Attractors)
    const perspScene = new THREE.Scene();
    perspScene.background = new THREE.Color(0x06070a);
    perspScene.fog = new THREE.FogExp2(0x06070a, 0.04);

    const perspCamera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    perspCamera.position.set(0, 0, 7.5);

    // Lights for 3D manifold
    const hemiLight = new THREE.HemisphereLight(0x00f2fe, 0x9d4edd, 0.8);
    perspScene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(4, 6, 5);
    perspScene.add(dirLight);

    // Manifold Group
    const manifoldGroup = new THREE.Group();
    perspScene.add(manifoldGroup);

    // Parametric Torus Knot / Clifford Manifold Mesh
    const manifoldGeo = new THREE.TorusKnotGeometry(1.6, 0.45, 128, 32, 2, 3);
    const manifoldMat = new THREE.MeshStandardMaterial({
      color: 0x00f2fe,
      roughness: 0.35,
      metalness: 0.65,
      wireframe: true,
      transparent: true,
      opacity: 0.65,
    });
    const manifoldMesh = new THREE.Mesh(manifoldGeo, manifoldMat);
    manifoldGroup.add(manifoldMesh);

    // Secondary inner wireframe cage for depth
    const innerGeo = new THREE.IcosahedronGeometry(1.2, 2);
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0x9d4edd,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    manifoldGroup.add(innerMesh);

    // Particles following attractor trajectories (Lorenz / Clifford flow)
    const particleCount = 2000;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleVelocities = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);

    const color1 = new THREE.Color(0x00f2fe);
    const color2 = new THREE.Color(0x9d4edd);

    for (let i = 0; i < particleCount; i++) {
      const idx = i * 3;
      particlePositions[idx] = (Math.random() - 0.5) * 5;
      particlePositions[idx + 1] = (Math.random() - 0.5) * 5;
      particlePositions[idx + 2] = (Math.random() - 0.5) * 5;

      particleVelocities[idx] = 0;
      particleVelocities[idx + 1] = 0;
      particleVelocities[idx + 2] = 0;

      const mixedColor = color1.clone().lerp(color2, Math.random());
      particleColors[idx] = mixedColor.r;
      particleColors[idx + 1] = mixedColor.g;
      particleColors[idx + 2] = mixedColor.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.045,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    manifoldGroup.add(particleSystem);

    // Contact ground glow
    const groundGeo = new THREE.PlaneGeometry(12, 12);
    const groundMat = new THREE.MeshBasicMaterial({
      color: 0x030610,
      depthWrite: false,
    });
    const groundPlane = new THREE.Mesh(groundGeo, groundMat);
    groundPlane.rotation.x = -Math.PI / 2;
    groundPlane.position.y = -2.8;
    perspScene.add(groundPlane);

    // 5. Animation Loop with FPS tracking and tab visibility safety
    let animationFrameId: number;
    let lastTime = performance.now();
    let accumulatedTime = 0;
    let frameCount = 0;
    let fpsTimer = 0;
    let fractalZoomAcc = 0;

    const tick = (currentTime: number) => {
      const dt = Math.min((currentTime - lastTime) / 1000, 0.1);
      lastTime = currentTime;

      const currentProps = propsRef.current;

      // FPS Calculation
      frameCount++;
      fpsTimer += dt;
      if (fpsTimer >= 1.0) {
        if (onFpsUpdate) onFpsUpdate(Math.round(frameCount / fpsTimer));
        frameCount = 0;
        fpsTimer = 0;
      }

      if (!currentProps.isPaused) {
        accumulatedTime += dt * currentProps.modulation.speedMultiplier;
        
        // Continuous smooth fractal zoom
        const zoomRate = currentProps.modulation.reducedMotion
          ? currentProps.math.fractalZoomSpeed * 0.15
          : currentProps.math.fractalZoomSpeed;
        fractalZoomAcc += dt * zoomRate * 0.35;
      }

      // Update Uniforms
      shaderUniforms.u_time.value = accumulatedTime;
      shaderUniforms.u_mode.value = MODE_MAP[currentProps.mode];
      shaderUniforms.u_palette.value = PALETTE_MAP[currentProps.palette];
      shaderUniforms.u_brightness.value = currentProps.modulation.brightness / 50;
      shaderUniforms.u_contrast.value = currentProps.modulation.contrast / 50;
      shaderUniforms.u_saturation.value = currentProps.modulation.saturation / 50;
      shaderUniforms.u_luminanceOsc.value = currentProps.modulation.luminanceOscillation / 100;
      shaderUniforms.u_oscFreq.value = currentProps.modulation.oscillationFrequency;
      shaderUniforms.u_blackout.value = currentProps.isBlackout ? 1.0 : 0.0;
      shaderUniforms.u_reducedMotion.value = currentProps.modulation.reducedMotion ? 1.0 : 0.0;

      // Strobe uniforms
      shaderUniforms.u_strobeEnabled.value = currentProps.modulation.strobe?.enabled ? 1.0 : 0.0;
      shaderUniforms.u_strobeFreq.value = currentProps.modulation.strobe?.frequency || 10.0;
      shaderUniforms.u_strobeIntensity.value = (currentProps.modulation.strobe?.intensity || 0) / 100;
      shaderUniforms.u_strobeWaveform.value =
        currentProps.modulation.strobe?.waveform === 'square' ? 0 :
        currentProps.modulation.strobe?.waveform === 'sine' ? 1 : 2;
      shaderUniforms.u_strobeDuty.value = currentProps.modulation.strobe?.dutyCycle || 0.5;
      shaderUniforms.u_strobeColorMode.value =
        currentProps.modulation.strobe?.colorMode === 'white' ? 0 :
        currentProps.modulation.strobe?.colorMode === 'color' ? 1 :
        currentProps.modulation.strobe?.colorMode === 'inverted' ? 2 : 3;

      // Math uniforms
      shaderUniforms.u_fractalZoom.value = fractalZoomAcc;
      shaderUniforms.u_fractalIter.value = currentProps.math.fractalIter;
      shaderUniforms.u_juliaC.value.set(currentProps.math.juliaCr, currentProps.math.juliaCi);
      shaderUniforms.u_fractalType.value = currentProps.math.fractalType === 'mandelbrot' ? 0 : 1;

      shaderUniforms.u_sacredSymmetry.value = currentProps.math.sacredSymmetry;
      shaderUniforms.u_sacredPattern.value =
        currentProps.math.sacredPattern === 'flower_of_life' ? 0 :
        currentProps.math.sacredPattern === 'metatron' ? 1 :
        currentProps.math.sacredPattern === 'mandala' ? 2 : 3;
      shaderUniforms.u_sacredRotation.value = currentProps.math.sacredRotationSpeed;
      shaderUniforms.u_sacredHarmonics.value = currentProps.math.sacredHarmonics;

      shaderUniforms.u_hypnaWarp.value = currentProps.math.hypnaWarpScale;
      shaderUniforms.u_hypnaSpeed.value = currentProps.math.hypnaFlowSpeed;
      shaderUniforms.u_hypnaComplexity.value = currentProps.math.hypnaComplexity;

      shaderUniforms.u_perceptualType.value =
        currentProps.math.perceptualType === 'spiral' ? 0 :
        currentProps.math.perceptualType === 'concentric' ? 1 : 2;
      shaderUniforms.u_waveFreq.value = currentProps.math.waveFrequency;
      shaderUniforms.u_waveAmp.value = currentProps.math.waveAmplitude;
      shaderUniforms.u_spiralDir.value = currentProps.math.spiralDirection;
      shaderUniforms.u_opticalSpeed.value = currentProps.math.opticalFlowSpeed;

      shaderUniforms.u_ganzUniformity.value = currentProps.math.ganzfeldUniformity;
      shaderUniforms.u_ganzFixation.value = currentProps.math.ganzfeldFixationReticle ? 1.0 : 0.0;
      shaderUniforms.u_ganzBreathing.value = currentProps.math.ganzfeldBreathingRate;

      // Render either 3D Manifold or 2D Shader Quad
      if (currentProps.mode === 'manifold') {
        if (!currentProps.isPaused) {
          const rotSpeed = currentProps.modulation.reducedMotion ? 0.08 : 0.25;
          manifoldGroup.rotation.y += dt * rotSpeed;
          manifoldGroup.rotation.x += dt * (rotSpeed * 0.4);

          // Update attractor particles (Lorenz / Clifford flow)
          const positions = particleGeo.attributes.position.array as Float32Array;
          const sigma = 10.0;
          const rho = 28.0;
          const beta = 8.0 / 3.0;
          const scale = 0.07;
          const flowDt = currentProps.modulation.reducedMotion ? 0.002 : 0.005;

          for (let i = 0; i < particleCount; i++) {
            const idx = i * 3;
            let x = positions[idx] / scale;
            let y = positions[idx + 1] / scale;
            let z = (positions[idx + 2] + 1.8) / scale;

            // Lorenz differential equations
            const dx = sigma * (y - x);
            const dy = x * (rho - z) - y;
            const dz = x * y - beta * z;

            x += dx * flowDt;
            y += dy * flowDt;
            z += dz * flowDt;

            // Respawn if diverged
            if (isNaN(x) || Math.abs(x) > 40 || Math.abs(y) > 40 || Math.abs(z) > 60) {
              positions[idx] = (Math.random() - 0.5) * 4;
              positions[idx + 1] = (Math.random() - 0.5) * 4;
              positions[idx + 2] = (Math.random() - 0.5) * 4;
            } else {
              positions[idx] = x * scale;
              positions[idx + 1] = y * scale;
              positions[idx + 2] = z * scale - 1.8;
            }
          }
          particleGeo.attributes.position.needsUpdate = true;
        }

        // Apply wireframe toggle and blackout
        manifoldMat.wireframe = currentProps.math.surfaceWireframe;
        manifoldMat.opacity = currentProps.isBlackout ? 0 : 0.65;
        particleMat.opacity = currentProps.isBlackout ? 0 : 0.8;

        // Apply stroboscopic pulse to 3D scene lights
        if (currentProps.modulation.strobe?.enabled && (currentProps.modulation.strobe?.intensity || 0) > 0 && !currentProps.isBlackout) {
          const sFreq = currentProps.modulation.strobe.frequency || 10;
          const sPhase = (accumulatedTime * sFreq) % 1;
          const sDuty = currentProps.modulation.strobe.dutyCycle || 0.5;
          let sFlash = 0;
          if (currentProps.modulation.strobe.waveform === 'square') {
            sFlash = sPhase < sDuty ? 1 : 0;
          } else if (currentProps.modulation.strobe.waveform === 'sine') {
            sFlash = 0.5 + 0.5 * Math.sin(accumulatedTime * sFreq * Math.PI * 2);
          } else {
            sFlash = sPhase < sDuty ? (1 - sPhase / sDuty) : 0;
          }
          const sIntens = (currentProps.modulation.strobe.intensity / 100);
          dirLight.intensity = 1.2 + sFlash * sIntens * 5.0;
          hemiLight.intensity = 0.8 + sFlash * sIntens * 3.0;
          if (currentProps.modulation.strobe.colorMode === 'dark') {
            dirLight.intensity *= (1 - sFlash * sIntens);
            hemiLight.intensity *= (1 - sFlash * sIntens);
          }
        } else {
          dirLight.intensity = 1.2;
          hemiLight.intensity = 0.8;
        }

        renderer.render(perspScene, perspCamera);
      } else {
        renderer.render(orthoScene, orthoCamera);
      }

      animationFrameId = requestAnimationFrame(tick);
    };

    animationFrameId = requestAnimationFrame(tick);

    // 6. Resize Observer
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;

      renderer.setSize(w, h);
      shaderUniforms.u_resolution.value.set(w, h);

      perspCamera.aspect = w / h;
      perspCamera.updateProjectionMatrix();
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      quadGeo.dispose();
      quadMat.dispose();
      manifoldGeo.dispose();
      manifoldMat.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      groundGeo.dispose();
      groundMat.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full overflow-hidden bg-black pointer-events-none select-none"
      style={{ touchAction: 'none' }}
    />
  );
};
