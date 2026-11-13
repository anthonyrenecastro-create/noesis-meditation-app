export const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 1.0);
}
`;

export const fragmentShader = `
precision highp float;

uniform float u_time;
uniform vec2 u_resolution;
uniform int u_mode; // 0: fractal, 1: sacred, 2: hypnagogic, 3: perceptual, 4: ganzfeld
uniform int u_palette; // 0..7

// Modulation Uniforms
uniform float u_brightness; // 0.0 - 2.0
uniform float u_contrast;   // 0.0 - 2.0
uniform float u_saturation; // 0.0 - 2.0
uniform float u_luminanceOsc; // 0.0 - 1.0
uniform float u_oscFreq;    // Hz
uniform float u_blackout;   // 0.0 or 1.0
uniform float u_reducedMotion; // 0.0 or 1.0

// Stroboscopic / Flashing Light Uniforms
uniform float u_strobeEnabled;   // 0.0 or 1.0
uniform float u_strobeFreq;      // 1.0 - 40.0 Hz
uniform float u_strobeIntensity; // 0.0 - 1.0
uniform int u_strobeWaveform;    // 0: square, 1: sine, 2: pulse
uniform float u_strobeDuty;      // 0.1 - 0.9
uniform int u_strobeColorMode;   // 0: white, 1: color, 2: inverted, 3: dark

// Math Uniforms
uniform float u_fractalZoom;
uniform int u_fractalIter;
uniform vec2 u_juliaC;
uniform int u_fractalType; // 0: mandelbrot, 1: julia

uniform float u_sacredSymmetry;
uniform int u_sacredPattern; // 0: flower, 1: metatron, 2: mandala, 3: tessellation
uniform float u_sacredRotation;
uniform float u_sacredHarmonics;

uniform float u_hypnaWarp;
uniform float u_hypnaSpeed;
uniform float u_hypnaComplexity;

uniform int u_perceptualType; // 0: spiral, 1: concentric, 2: interference
uniform float u_waveFreq;
uniform float u_waveAmp;
uniform float u_spiralDir;
uniform float u_opticalSpeed;

uniform float u_ganzUniformity;
uniform float u_ganzFixation;
uniform float u_ganzBreathing;

varying vec2 vUv;

#define PI 3.14159265359
#define TWO_PI 6.28318530718

// --- COLOR PALETTE GENERATION (Cosine Gradients) ---
vec3 pal(in float t, in vec3 a, in vec3 b, in vec3 c, in vec3 d) {
  return a + b * cos(TWO_PI * (c * t + d));
}

vec3 getPaletteColor(float t, int pIndex) {
  t = fract(t);
  
  if (pIndex == 0) { // Cosmic
    return pal(t, vec3(0.5, 0.5, 0.5), vec3(0.5, 0.5, 0.5), vec3(1.0, 1.0, 1.0), vec3(0.0, 0.33, 0.67));
  } else if (pIndex == 1) { // Bioluminescent
    return pal(t, vec3(0.1, 0.4, 0.5), vec3(0.2, 0.5, 0.5), vec3(1.0, 1.0, 1.0), vec3(0.2, 0.5, 0.7));
  } else if (pIndex == 2) { // Infrared
    return pal(t, vec3(0.5, 0.2, 0.2), vec3(0.5, 0.2, 0.2), vec3(1.0, 0.8, 0.5), vec3(0.0, 0.1, 0.2));
  } else if (pIndex == 3) { // Monochrome
    return vec3(0.85 + 0.15 * cos(TWO_PI * t)) * (0.2 + 0.8 * t);
  } else if (pIndex == 4) { // Twilight
    return pal(t, vec3(0.38, 0.35, 0.55), vec3(0.35, 0.35, 0.40), vec3(1.0, 1.0, 0.7), vec3(0.8, 0.4, 0.2));
  } else if (pIndex == 5) { // Aurora
    return pal(t, vec3(0.2, 0.6, 0.5), vec3(0.3, 0.4, 0.4), vec3(1.0, 1.0, 1.0), vec3(0.3, 0.6, 0.1));
  } else if (pIndex == 6) { // Solaris
    return pal(t, vec3(0.65, 0.45, 0.2), vec3(0.4, 0.3, 0.15), vec3(1.0, 1.0, 1.0), vec3(0.05, 0.15, 0.25));
  } else { // Ganzfeld-Warm
    return pal(t, vec3(0.8, 0.6, 0.55), vec3(0.18, 0.15, 0.12), vec3(0.5, 0.5, 0.5), vec3(0.0, 0.1, 0.2));
  }
}

// Complex multiplication
vec2 cMul(vec2 a, vec2 b) {
  return vec2(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x);
}

// 2D Rotation
vec2 rotate(vec2 p, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return vec2(p.x * c - p.y * s, p.x * s + p.y * c);
}

// Noise helpers
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p, int octaves) {
  float v = 0.0;
  float amp = 0.5;
  vec2 shift = vec2(100.0);
  mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
  for (int i = 0; i < 6; i++) {
    if (i >= octaves) break;
    v += amp * noise(p);
    p = rot * p * 2.0 + shift;
    amp *= 0.5;
  }
  return v;
}

// --- MODE A: FRACTAL IMMERSION ---
vec3 renderFractal(vec2 uv) {
  float timeMotion = u_time * (u_reducedMotion > 0.5 ? 0.08 : 0.2);
  
  // Continuous smooth zoom that never collapses 32-bit float precision
  float zLoop = mod(u_fractalZoom * 0.35, 6.0);
  float zoom = exp(zLoop);
  
  vec2 aspect = vec2(u_resolution.x / u_resolution.y, 1.0);
  vec2 p = (uv - 0.5) * aspect;

  vec2 z = vec2(0.0);
  vec2 c = vec2(0.0);

  if (u_fractalType == 0) { // Mandelbrot Zoom
    // Center at iconic Seahorse Valley boundary
    vec2 center = vec2(-0.743643887, 0.1318259);
    c = center + p * (2.6 / zoom);
    z = vec2(0.0);
  } else { // Julia Set Explorer
    z = p * (2.4 / zoom);
    c = u_juliaC + vec2(sin(timeMotion * 0.2) * 0.02, cos(timeMotion * 0.15) * 0.02);
  }

  float n = 0.0;
  float maxIter = max(16.0, float(u_fractalIter));
  float trap = 1e10;
  float escaped = 0.0;
  float finalDot = 0.0;

  for (int i = 0; i < 120; i++) {
    if (float(i) >= maxIter) break;
    // z = z^2 + c
    z = vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + c;
    float dotZ = dot(z, z);
    trap = min(trap, length(z));
    if (dotZ > 4.0) {
      n = float(i);
      escaped = 1.0;
      finalDot = dotZ;
      break;
    }
  }

  vec3 col = vec3(0.0);
  if (escaped < 0.5) {
    // Interior set: deep luminous glow and subtle resonance contour
    float t = trap * 0.8 + timeMotion * 0.03;
    col = getPaletteColor(t, u_palette) * 0.45;
    col += vec3(0.04, 0.06, 0.1);
  } else {
    // Exterior: smooth continuous iteration (safe against NaNs)
    float safeDot = max(4.0001, finalDot);
    float nu = n + 1.0 - log2(max(0.001, log2(safeDot)));
    float colIndex = (nu / maxIter) * 3.2 + timeMotion * 0.04;
    col = getPaletteColor(colIndex, u_palette);
    
    // Delicate luminous edge glow
    float edge = clamp(1.0 - trap * 0.5, 0.0, 1.0);
    col += vec3(0.12, 0.16, 0.22) * pow(edge, 2.0);
  }

  return col;
}

// --- MODE B: SACRED GEOMETRY ---
vec3 renderSacredGeometry(vec2 uv) {
  float timeMotion = u_reducedMotion > 0.5 ? u_time * 0.1 : u_time;
  vec2 p = (uv - 0.5) * vec2(u_resolution.x / u_resolution.y, 1.0) * 2.2;
  p = rotate(p, timeMotion * u_sacredRotation * 0.15);
  
  float r = length(p);
  float a = atan(p.y, p.x);
  
  float sym = max(3.0, u_sacredSymmetry);
  float sector = TWO_PI / sym;
  a = mod(a, sector) - sector * 0.5;
  a = abs(a);
  
  vec2 symP = vec2(cos(a), sin(a)) * r;
  float line = 0.0;
  
  if (u_sacredPattern == 0) { // Flower of Life
    for (int i = 0; i < 6; i++) {
      float ang = float(i) * PI / 3.0 + timeMotion * 0.02;
      vec2 center = vec2(cos(ang), sin(ang)) * 0.45;
      float d = abs(length(p - center) - 0.45);
      line += 0.015 / (d + 0.015);
    }
    line += 0.018 / (abs(length(p) - 0.45) + 0.015);
    line += 0.015 / (abs(length(p) - 0.9) + 0.015);
    line += 0.012 / (abs(length(p) - 1.35) + 0.018);
  } else if (u_sacredPattern == 1) { // Metatron's Cube
    for (int k = 1; k <= 3; k++) {
      float ringRadius = float(k) * 0.35;
      line += 0.012 / (abs(length(p) - ringRadius) + 0.015);
    }
    float chord = abs(symP.y - 0.35);
    float chord2 = abs(symP.x * 0.866 + symP.y * 0.5 - 0.6);
    line += 0.014 / (chord + 0.016);
    line += 0.014 / (chord2 + 0.016);
  } else if (u_sacredPattern == 2) { // Rotating Mandala
    float harmonicRing = sin(r * 18.0 - timeMotion * 0.5 + a * u_sacredHarmonics);
    line += smoothstep(0.7, 0.98, harmonicRing) * 1.5;
    line += 0.02 / (abs(sin(a * sym + r * 6.0)) + 0.03);
  } else { // Recursive Tessellation
    vec2 grid = fract(symP * 4.0) - 0.5;
    float box = max(abs(grid.x), abs(grid.y));
    line += 0.01 / (abs(box - 0.4) + 0.02);
    line += 0.01 / (abs(length(grid) - 0.3) + 0.02);
  }
  
  float palCoord = r * 0.4 + timeMotion * 0.05 + line * 0.1;
  vec3 baseCol = getPaletteColor(palCoord, u_palette);
  float vignette = smoothstep(1.6, 0.2, r);
  return baseCol * line * vignette;
}

// --- MODE C: HYPNAGOGIC VISUALS ---
vec3 renderHypnagogic(vec2 uv) {
  float timeMotion = u_reducedMotion > 0.5 ? u_time * 0.06 : u_time * 0.15;
  vec2 p = (uv - 0.5) * vec2(u_resolution.x / u_resolution.y, 1.0) * (2.0 / max(0.2, u_hypnaWarp));
  
  vec2 q = vec2(
    fbm(p + vec2(0.0, 0.0) + timeMotion * u_hypnaSpeed * 0.2, 5),
    fbm(p + vec2(5.2, 1.3) + timeMotion * u_hypnaSpeed * 0.2, 5)
  );
  
  vec2 r = vec2(
    fbm(p + 4.0 * q + vec2(1.7, 9.2) + timeMotion * 0.1, 5),
    fbm(p + 4.0 * q + vec2(8.3, 2.8) + timeMotion * 0.1, 5)
  );
  
  float f = fbm(p + 4.0 * r + timeMotion * 0.05, int(u_hypnaComplexity));
  vec3 col = getPaletteColor(f * 1.8 + length(q) * 0.5, u_palette);
  col = mix(col, getPaletteColor(length(r) * 1.2 + timeMotion * 0.05, u_palette), 0.45);
  col += vec3(0.12, 0.15, 0.18) * pow(f, 3.0) * 1.5;
  return col;
}

// --- MODE D: PERCEPTUAL MOTION ---
vec3 renderPerceptualMotion(vec2 uv) {
  float timeMotion = u_reducedMotion > 0.5 ? u_time * 0.15 : u_time;
  vec2 p = (uv - 0.5) * vec2(u_resolution.x / u_resolution.y, 1.0);
  float r = length(p);
  float a = atan(p.y, p.x);
  
  float wave = 0.0;
  
  if (u_perceptualType == 0) { // Logarithmic Spiral
    float spiral = log(max(r, 0.001)) * 3.5 - a * u_spiralDir + timeMotion * u_opticalSpeed * 1.5;
    wave = 0.5 + 0.5 * sin(spiral * u_waveFreq);
    wave = smoothstep(0.1, 0.9, wave);
  } else if (u_perceptualType == 1) { // Concentric Circles
    float ripples = sin(r * u_waveFreq * 14.0 - timeMotion * u_opticalSpeed * 2.0);
    wave = 0.5 + 0.5 * ripples;
  } else { // Wave Interference
    vec2 s1 = vec2(-0.35, -0.2);
    vec2 s2 = vec2(0.35, -0.2);
    vec2 s3 = vec2(0.0, 0.35);
    vec2 s4 = vec2(sin(timeMotion * 0.2) * 0.3, cos(timeMotion * 0.25) * 0.3);
    
    float d1 = length(p - s1);
    float d2 = length(p - s2);
    float d3 = length(p - s3);
    float d4 = length(p - s4);
    
    float k = u_waveFreq * 16.0;
    float omega = u_opticalSpeed * 2.2;
    
    float I = sin(k * d1 - omega * timeMotion) +
              sin(k * d2 - omega * timeMotion + 1.57) +
              sin(k * d3 - omega * timeMotion + 3.14) +
              sin(k * d4 - omega * timeMotion * 0.8);
              
    wave = 0.5 + 0.15 * I * u_waveAmp;
    wave = clamp(wave, 0.0, 1.0);
  }
  
  vec3 col = getPaletteColor(wave + timeMotion * 0.02, u_palette);
  col *= smoothstep(1.3, 0.4, r);
  return col;
}

// --- MODE F: GANZFELD-INSPIRED ---
vec3 renderGanzfeld(vec2 uv) {
  float timeMotion = u_time * (u_reducedMotion > 0.5 ? 0.04 : 0.09);
  vec2 p = (uv - 0.5) * vec2(u_resolution.x / u_resolution.y, 1.0);
  float dist = length(p);

  // 1. Organic slow chromatic drift across the field
  float drift = timeMotion * 0.25;
  
  // Dispersion controls how soft the radial luminous wash is
  float dispersion = (1.0 - u_ganzUniformity) * 0.45;
  float tCenter = drift;
  float tPeriphery = drift + dispersion * (dist + 0.2) + sin(p.x * 2.5 + timeMotion) * 0.06;

  vec3 colCenter = getPaletteColor(tCenter, u_palette);
  vec3 colPeriphery = getPaletteColor(tPeriphery + 0.15, u_palette);

  // 2. Soft radial luminous wash
  float radialFalloff = smoothstep(1.3, 0.0, dist);
  float blendFactor = mix(0.2, radialFalloff, 1.0 - u_ganzUniformity);
  vec3 fieldCol = mix(colPeriphery, colCenter, blendFactor);

  // 3. Gentle breathing luminance modulation (breathing cycle)
  float breathFreq = max(0.04, u_ganzBreathing * 0.15);
  float breath = sin(u_time * breathFreq * TWO_PI) * 0.5 + 0.5;
  float breathMultiplier = 0.85 + breath * 0.3; // perceptible gentle luminous swell
  fieldCol *= breathMultiplier;

  // 4. Subtle spatial perceptual dither
  float dither = (hash(uv * 800.0 + fract(u_time)) - 0.5) * 0.015;
  fieldCol += vec3(dither);

  // 5. Central Fixation Reticle (Meditation anchor point)
  if (u_ganzFixation > 0.5) {
    float r = length(p);
    // Central glowing anchor point
    float dotCenter = smoothstep(0.012, 0.003, r);
    // Subtle meditation ring
    float ring = smoothstep(0.002, 0.0, abs(r - 0.045));
    // Crosshairs
    float crossHair = (smoothstep(0.002, 0.0, abs(p.x)) * step(abs(p.y), 0.06)) +
                      (smoothstep(0.002, 0.0, abs(p.y)) * step(abs(p.x), 0.06));
    float reticleTotal = clamp(dotCenter * 1.6 + ring * 0.9 + crossHair * 0.8, 0.0, 1.0);
    
    vec3 reticleColor = vec3(0.96, 0.98, 1.0);
    fieldCol = mix(fieldCol, reticleColor, reticleTotal * 0.8);
  }

  return fieldCol;
}

void main() {
  if (u_blackout > 0.5) {
    gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }
  
  vec3 color = vec3(0.0);
  
  if (u_mode == 0) {
    color = renderFractal(vUv);
  } else if (u_mode == 1) {
    color = renderSacredGeometry(vUv);
  } else if (u_mode == 2) {
    color = renderHypnagogic(vUv);
  } else if (u_mode == 3) {
    color = renderPerceptualMotion(vUv);
  } else {
    color = renderGanzfeld(vUv);
  }
  
  // 1. Luminance Oscillation
  if (u_luminanceOsc > 0.01) {
    float osc = sin(u_time * u_oscFreq * TWO_PI) * 0.5 + 0.5;
    float oscFactor = 1.0 + (osc - 0.5) * (u_luminanceOsc * 0.25);
    color *= oscFactor;
  }
  
  // 2. Contrast adjustment
  color = (color - 0.5) * u_contrast + 0.5;
  
  // 3. Brightness adjustment
  color *= u_brightness;
  
  // 4. Saturation adjustment
  float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
  color = mix(vec3(luma), color, u_saturation);

  // 5. STROBOSCOPIC / FLASHING LIGHT ENGINE
  if (u_strobeEnabled > 0.5 && u_strobeIntensity > 0.01) {
    float phase = fract(u_time * u_strobeFreq);
    float flash = 0.0;
    
    if (u_strobeWaveform == 0) { // Square Wave Strobe (Crisp On/Off Flash)
      flash = phase < u_strobeDuty ? 1.0 : 0.0;
    } else if (u_strobeWaveform == 1) { // Sine Wave Flash
      flash = 0.5 + 0.5 * sin(u_time * u_strobeFreq * TWO_PI);
    } else { // Stroboscopic Pulse (Sharp Burst)
      flash = smoothstep(0.0, 0.03, phase) * smoothstep(u_strobeDuty, u_strobeDuty - 0.03, phase);
    }
    
    vec3 flashColor = vec3(1.0);
    if (u_strobeColorMode == 1) { // Palette / Chromatic Flash
      flashColor = getPaletteColor(u_time * 0.1, u_palette) * 1.5;
    } else if (u_strobeColorMode == 2) { // Inverted / Negative Flash
      flashColor = vec3(1.0) - color;
    } else if (u_strobeColorMode == 3) { // Shutter / Dark Strobe
      flashColor = vec3(0.0);
    }
    
    color = mix(color, flashColor, flash * u_strobeIntensity);
  }
  
  color = clamp(color, 0.0, 1.0);
  gl_FragColor = vec4(color, 1.0);
}
`;
