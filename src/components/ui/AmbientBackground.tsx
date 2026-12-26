'use client';

import React, { useEffect, useRef } from 'react';
import { hasFinePointer, prefersReducedMotion } from '@/lib/lenis';
import {
  ATMOSPHERE_EVENT,
  getStoredAtmosphereMode,
  resolveAtmosphere,
  type AtmosphereEffect,
  type AtmosphereMode,
  type TimeOfDay,
} from '@/lib/atmosphere';
import { parseCssRgb, type RgbTuple } from '@/lib/utils';

const rgba = (c: RgbTuple, a: number) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;

const FOV = 420;
const Z_NEAR = 130;
const Z_MID = 360;
const Z_FAR = 980;
const BANK_STEP = 6;
const MAX_BASE_SNOW = 36;
const MAX_LEDGE_SNOW = 26;

interface Particle3D {
  wx: number;
  wy: number;
  wz: number;
  vz: number;
  vy: number;
  vx: number;
  phase: number;
  flutterFreq: number;
  baseSize: number;
  alpha: number;
}

interface Ripple3D {
  wx: number;
  wy: number;
  wz: number;
  r: number;
  maxR: number;
  alpha: number;
}

interface Crumb {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
}

interface ThrownBall {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

interface LedgeSurface {
  el: HTMLElement;
  heights: Float32Array;
  cols: number;
  width: number;
  maxH: number;
}

function isLedgeVisible(el: HTMLElement): boolean {
  let curr: HTMLElement | null = el;
  for (let depth = 0; depth < 5 && curr; depth++) {
    const st = window.getComputedStyle(curr);
    if (st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity) < 0.35) {
      return false;
    }
    curr = curr.parentElement;
  }
  return true;
}

function createSoftSprite(core: string, mid: string, outer: string = 'rgba(255,255,255,0)'): HTMLCanvasElement {
  const size = 32;
  const sprite = document.createElement('canvas');
  sprite.width = size;
  sprite.height = size;
  const sCtx = sprite.getContext('2d');
  if (sCtx) {
    const half = size / 2;
    const grad = sCtx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, core);
    grad.addColorStop(0.45, mid);
    grad.addColorStop(0.78, outer);
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    sCtx.fillStyle = grad;
    sCtx.beginPath();
    sCtx.arc(half, half, half, 0, Math.PI * 2);
    sCtx.fill();
  }
  return sprite;
}

function addSnowToBank(heights: Float32Array, cols: number, localX: number, amount: number, maxH: number) {
  const center = Math.round(localX / BANK_STEP);
  const spread = 3;
  for (let offset = -spread; offset <= spread; offset++) {
    const idx = center + offset;
    if (idx < 0 || idx >= cols) continue;
    const weight = Math.exp(-(offset * offset) / 3.2);
    heights[idx] = Math.min(maxH, heights[idx] + amount * weight);
  }
}

function relaxBank(heights: Float32Array, cols: number) {
  if (cols < 3) return;
  for (let i = 1; i < cols - 1; i++) {
    const avg = (heights[i - 1] + heights[i + 1]) * 0.5;
    heights[i] += (avg - heights[i]) * 0.12;
  }
}

function carveBank(
  heights: Float32Array,
  cols: number,
  localX: number,
  scoopRadiusPx: number
): number {
  const center = Math.round(localX / BANK_STEP);
  const span = Math.ceil(scoopRadiusPx / BANK_STEP);
  let collected = 0;
  for (let offset = -span; offset <= span; offset++) {
    const idx = center + offset;
    if (idx < 0 || idx >= cols) continue;
    const dist = Math.abs(offset * BANK_STEP);
    if (dist > scoopRadiusPx) continue;
    const factor = Math.cos((dist / scoopRadiusPx) * (Math.PI * 0.5));
    const take = Math.min(heights[idx], heights[idx] * 0.42 * factor + 0.55 * factor);
    if (take > 0) {
      heights[idx] = Math.max(0, heights[idx] - take);
      collected += take;
    }
  }
  return collected;
}

function drawSnowDrift(
  ctx: CanvasRenderingContext2D,
  heights: Float32Array,
  cols: number,
  originX: number,
  baseY: number,
  width: number,
  isDark: boolean,
  roundedEnds: boolean
) {
  // Find max height to skip empty ledges quickly
  let maxH = 0;
  for (let i = 0; i < cols; i++) {
    if (heights[i] > maxH) maxH = heights[i];
  }
  if (maxH < 0.8) return;

  ctx.save();
  ctx.beginPath();

  const startY = roundedEnds ? baseY : baseY + 4;
  ctx.moveTo(originX, startY);

  // Smooth curve along snowdrift ridge
  const firstH = roundedEnds ? Math.min(heights[0], 3) : heights[0];
  ctx.lineTo(originX, baseY - firstH);

  const segStep = width / Math.max(1, cols - 1);
  for (let i = 0; i < cols - 1; i++) {
    const x0 = originX + i * segStep;
    const y0 = baseY - (roundedEnds && i === 0 ? Math.min(heights[i], 4) : heights[i]);
    const x1 = originX + (i + 1) * segStep;
    const h1 =
      roundedEnds && i + 1 === cols - 1 ? Math.min(heights[i + 1], 4) : heights[i + 1];
    const y1 = baseY - h1;
    const midX = (x0 + x1) * 0.5;
    const midY = (y0 + y1) * 0.5;
    ctx.quadraticCurveTo(x0, y0, midX, midY);
  }

  const endX = originX + width;
  const endH = roundedEnds ? Math.min(heights[cols - 1], 3) : heights[cols - 1];
  ctx.lineTo(endX, baseY - endH);
  ctx.lineTo(endX, startY);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, baseY - maxH - 2, 0, baseY + 2);
  if (isDark) {
    grad.addColorStop(0, 'rgba(246, 248, 252, 0.96)');
    grad.addColorStop(0.55, 'rgba(226, 232, 242, 0.92)');
    grad.addColorStop(1, 'rgba(196, 206, 224, 0.88)');
  } else {
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
    grad.addColorStop(0.65, 'rgba(232, 238, 250, 0.95)');
    grad.addColorStop(1, 'rgba(198, 212, 238, 0.92)');
  }
  ctx.fillStyle = grad;

  if (!isDark && (!roundedEnds || width >= 320)) {
    ctx.shadowColor = 'rgba(29, 53, 212, 0.2)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 1;
  }
  ctx.fill();

  // Subtle top frost rim highlight
  ctx.shadowBlur = 0;
  ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.65)' : 'rgba(148, 172, 226, 0.55)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

function drawSnowball(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  isDark: boolean
) {
  if (r < 2) return;
  ctx.save();
  ctx.shadowColor = isDark ? 'rgba(0, 0, 0, 0.55)' : 'rgba(29, 53, 212, 0.28)';
  ctx.shadowBlur = Math.max(6, r * 0.7);
  ctx.shadowOffsetY = Math.max(2, r * 0.2);

  const grad = ctx.createRadialGradient(x - r * 0.32, y - r * 0.34, r * 0.12, x, y, r);
  if (isDark) {
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.55, '#E4EAF4');
    grad.addColorStop(1, '#AEBBD2');
  } else {
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.58, '#DCE5F7');
    grad.addColorStop(1, '#98AEDB');
  }

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  // Crisp subtle icy rim
  ctx.shadowBlur = 0;
  ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.45)' : 'rgba(46, 74, 152, 0.38)';
  ctx.lineWidth = 0.85;
  ctx.stroke();
  ctx.restore();
}

export function AmbientBackground() {
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const fgCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const bgCanvas = bgCanvasRef.current;
    const fgCanvas = fgCanvasRef.current;
    if (!bgCanvas || !fgCanvas) return;
    const bgCtx = bgCanvas.getContext('2d');
    const fgCtx = fgCanvas.getContext('2d');
    if (!bgCtx || !fgCtx) return;

    const reduce = prefersReducedMotion();
    const fine = hasFinePointer();

    let accent: RgbTuple = [29, 53, 212];
    let ink: RgbTuple = [24, 25, 23];
    let isDark = false;

    const syncThemeColors = () => {
      const root = document.documentElement;
      const styles = getComputedStyle(root);
      isDark = root.classList.contains('dark');
      accent = parseCssRgb(styles.getPropertyValue('--accent-primary'), accent);
      ink = parseCssRgb(styles.getPropertyValue('--text-primary'), ink);
    };
    syncThemeColors();

    let w = 0;
    let h = 0;
    let dpr = 1;
    const gridCanvas = document.createElement('canvas');
    const gridCtx = gridCanvas.getContext('2d');

    // Organic real snow sprites (no cartoony stars)
    const snowDarkSprite = createSoftSprite(
      'rgba(255, 255, 255, 0.98)',
      'rgba(225, 235, 252, 0.72)',
      'rgba(200, 215, 240, 0.14)'
    );
    const snowLightSprite = createSoftSprite(
      'rgba(44, 74, 178, 0.92)',
      'rgba(88, 122, 224, 0.56)',
      'rgba(155, 180, 245, 0.15)'
    );

    const moteWarmSprite = createSoftSprite('rgba(245, 185, 86, 0.92)', 'rgba(229, 149, 52, 0.32)');
    const moteCoolSprite = createSoftSprite('rgba(95, 125, 235, 0.86)', 'rgba(65, 95, 210, 0.28)');

    const pointer = {
      targetX: -999,
      targetY: -999,
      x: -999,
      y: -999,
      prevX: -999,
      prevY: -999,
      vx: 0,
      vy: 0,
      active: false,
    };
    const cam = { x: 0, y: 0 };
    const GRID = 48;
    const SPOTLIGHT_R = 210;
    const CONTOUR_COUNT = 5;

    let mode: AtmosphereMode = getStoredAtmosphereMode();
    let activeEffect: AtmosphereEffect = 'off';
    let activeTimeOfDay: TimeOfDay = 'night';
    let particles: Particle3D[] = [];
    let ripples: Ripple3D[] = [];
    let crumbs: Crumb[] = [];
    let thrownBalls: ThrownBall[] = [];

    // Accumulated snow banks (bottom viewport base + [data-snow-ledge] card surfaces)
    let baseCols = 0;
    let baseHeights = new Float32Array(0);
    let ledges: LedgeSurface[] = [];
    let snowballRadius = 0;
    let lastScoopTime = 0;
    let frameCounter = 0;

    let raf = 0;
    let lastTime = performance.now();

    const frustumHalfW = (wz: number) => Math.max(w, 360) * 0.56 * (wz / FOV);
    const frustumHalfH = (wz: number) => Math.max(h, 480) * 0.56 * (wz / FOV);

    const initSnowBanks = () => {
      if (w === 0) return;
      baseCols = Math.max(2, Math.ceil(w / BANK_STEP) + 1);
      baseHeights = new Float32Array(baseCols);
      // Light organic starter bank along the bottom so it feels alive right away
      for (let i = 0; i < baseCols; i++) {
        const t = i / baseCols;
        baseHeights[i] =
          3.5 +
          Math.sin(t * Math.PI * 5.2) * 2.2 +
          Math.cos(t * Math.PI * 11.7) * 1.1 +
          Math.sin(t * Math.PI) * 2.4;
      }

      const ledgeEls = Array.from(document.querySelectorAll<HTMLElement>('[data-snow-ledge]'));
      ledges = ledgeEls.map((el) => {
        const rect = el.getBoundingClientRect();
        const lw = Math.max(90, Math.round(rect.width || el.offsetWidth || 160));
        const isCompactLedge = el.dataset.snowLedge === 'button' || lw <= 310;
        const maxH = isCompactLedge ? 11 : MAX_LEDGE_SNOW;
        const cols = Math.max(2, Math.ceil(lw / BANK_STEP) + 1);
        const heights = new Float32Array(cols);
        for (let i = 0; i < cols; i++) {
          const t = i / cols;
          const taper = Math.sin(t * Math.PI);
          const base = isCompactLedge ? 3.2 : 5.5;
          const amp = isCompactLedge ? 1.4 : 2.4;
          heights[i] =
            taper *
            (base + Math.sin(t * Math.PI * 4.3 + 0.6) * amp + Math.cos(t * Math.PI * 9.5) * (amp * 0.5));
        }
        return { el, heights, cols, width: lw, maxH };
      });
    };

    const spawnParticle = (effect: AtmosphereEffect, randomY = true): Particle3D => {
      const wz = Z_NEAR + Math.random() * (Z_FAR - Z_NEAR);
      const halfFw = frustumHalfW(wz);
      const halfFh = frustumHalfH(wz);
      const mass = 0.55 + Math.random() * 0.9;
      return {
        wx: (Math.random() * 2 - 1) * halfFw,
        wy: randomY ? (Math.random() * 2 - 1) * halfFh : -halfFh * 1.05,
        wz,
        vz:
          effect === 'snow'
            ? -(14 + Math.random() * 34)
            : effect === 'rain'
            ? -(10 + Math.random() * 20)
            : -(16 + Math.random() * 28),
        vy:
          effect === 'snow'
            ? (44 + Math.random() * 54) * mass * (wz / FOV) * 0.68
            : effect === 'rain'
            ? (320 + Math.random() * 220) * (wz / FOV) * 0.68
            : -(18 + Math.random() * 26) * (wz / FOV) * 0.7,
        vx:
          effect === 'snow'
            ? (Math.random() - 0.5) * 28 * (wz / FOV) * 0.7
            : effect === 'rain'
            ? (46 + Math.random() * 24) * (wz / FOV) * 0.68
            : (Math.random() - 0.5) * 24 * (wz / FOV) * 0.7,
        phase: Math.random() * Math.PI * 2,
        flutterFreq: 0.7 + Math.random() * 1.4,
        baseSize:
          effect === 'snow'
            ? 1.8 + Math.random() * 2.8
            : effect === 'rain'
            ? 10 + Math.random() * 11
            : 3.0 + Math.random() * 4.2,
        alpha: 0.42 + Math.random() * 0.54,
      };
    };

    const seedParticles = (effect: AtmosphereEffect) => {
      if (reduce || effect === 'off' || w === 0 || h === 0) {
        particles = [];
        ripples = [];
        crumbs = [];
        thrownBalls = [];
        snowballRadius = 0;
        fgCtx.clearRect(0, 0, w, h);
        return;
      }
      const isCompact = w < 768 || !fine;
      const count =
        effect === 'rain'
          ? isCompact
            ? 38
            : 130
          : effect === 'snow'
          ? isCompact
            ? 56
            : 260
          : isCompact
          ? 20
          : 60;

      particles = Array.from({ length: count }, () => spawnParticle(effect, true));
      ripples = [];
      crumbs = [];
      thrownBalls = [];
      snowballRadius = 0;
      if (effect === 'snow') {
        initSnowBanks();
      } else {
        baseHeights = new Float32Array(0);
        ledges = [];
      }
    };

    const syncAtmosphere = () => {
      const resolved = resolveAtmosphere(mode, new Date());
      const changed = resolved.effect !== activeEffect;
      activeEffect = resolved.effect;
      activeTimeOfDay = resolved.timeOfDay;
      if (changed) seedParticles(activeEffect);
    };
    syncAtmosphere();

    const drawGridLines = (
      targetCtx: CanvasRenderingContext2D,
      x0: number,
      y0: number,
      x1: number,
      y1: number
    ) => {
      const startX = Math.floor(x0 / GRID) * GRID;
      const startY = Math.floor(y0 / GRID) * GRID;
      targetCtx.beginPath();
      for (let x = startX; x <= x1; x += GRID) {
        targetCtx.moveTo(x + 0.5, y0);
        targetCtx.lineTo(x + 0.5, y1);
      }
      for (let y = startY; y <= y1; y += GRID) {
        targetCtx.moveTo(x0, y + 0.5);
        targetCtx.lineTo(x1, y + 0.5);
      }
      targetCtx.stroke();
    };

    const rebuildGridCache = () => {
      if (!gridCtx || w === 0 || h === 0) return;
      gridCanvas.width = Math.floor(w * dpr);
      gridCanvas.height = Math.floor(h * dpr);
      gridCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      gridCtx.clearRect(0, 0, w, h);
      gridCtx.lineWidth = 1;
      gridCtx.strokeStyle = rgba(ink, isDark ? 0.045 : 0.04);
      drawGridLines(gridCtx, 0, 0, w, h);
    };

    const drawScene = (now: number) => {
      raf = 0;
      const isCompact = w < 768 || !fine;
      const hasParticles = !reduce && activeEffect !== 'off' && particles.length > 0;
      frameCounter++;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      let keepAnimating = hasParticles || thrownBalls.length > 0 || crumbs.length > 0;
      if (pointer.active && !reduce) {
        const ease = 1 - Math.exp(-dt * 16);
        const dx = pointer.targetX - pointer.x;
        const dy = pointer.targetY - pointer.y;
        pointer.prevX = pointer.x;
        pointer.prevY = pointer.y;
        pointer.x += dx * ease;
        pointer.y += dy * ease;
        pointer.vx = (pointer.x - pointer.prevX) / dt;
        pointer.vy = (pointer.y - pointer.prevY) / dt;
        if (Math.hypot(dx, dy) > 0.5) keepAnimating = true;
      }

      const useMouseCam = fine && pointer.active && activeEffect === 'motes';
      const targetCamX = useMouseCam ? -(pointer.x - w * 0.5) * 0.24 : 0;
      const targetCamY =
        (useMouseCam ? -(pointer.y - h * 0.5) * 0.14 : 0) - (window.scrollY % 2400) * 0.02;
      const camEase = 1 - Math.exp(-dt * 6);
      cam.x += (targetCamX - cam.x) * camEase;
      cam.y += (targetCamY - cam.y) * camEase;

      bgCtx.clearRect(0, 0, w, h);
      fgCtx.clearRect(0, 0, w, h);

      if (gridCanvas.width > 0) {
        bgCtx.drawImage(gridCanvas, 0, 0, w, h);
      }

      // Subtle time-of-day atmospheric horizon wash
      if (activeEffect !== 'off') {
        const horizonColor =
          activeTimeOfDay === 'evening'
            ? 'rgba(217, 119, 6, 0.05)'
            : activeEffect === 'snow'
            ? isDark
              ? 'rgba(96, 165, 250, 0.06)'
              : 'rgba(29, 53, 212, 0.04)'
            : isDark
            ? 'rgba(56, 189, 248, 0.045)'
            : 'rgba(29, 53, 212, 0.035)';
        const wash = bgCtx.createRadialGradient(w * 0.5, 0, 0, w * 0.5, 0, Math.max(w, h) * 0.72);
        wash.addColorStop(0, horizonColor);
        wash.addColorStop(1, 'rgba(0, 0, 0, 0)');
        bgCtx.fillStyle = wash;
        bgCtx.fillRect(0, 0, w, h);
      }

      const scrollPhase = window.scrollY * 0.001;
      const step = Math.max(28, Math.floor(w / 36));
      for (let i = 0; i < CONTOUR_COUNT; i++) {
        const baseY = h * (0.15 + (i / (CONTOUR_COUNT - 1)) * 0.7);
        const useAccent = i % 2 === 1;
        bgCtx.beginPath();
        for (let x = 0; x <= w + step; x += step) {
          const wave =
            Math.sin(x * 0.002 + scrollPhase + i * 0.95) * 30 +
            Math.cos(x * 0.0042 + scrollPhase * 0.6 + i * 1.4) * 14;
          const y = baseY + wave;
          if (x === 0) bgCtx.moveTo(x, y);
          else bgCtx.lineTo(x, y);
        }
        bgCtx.strokeStyle = useAccent
          ? rgba(accent, isDark ? 0.12 : 0.085)
          : rgba(ink, isDark ? 0.07 : 0.055);
        bgCtx.lineWidth = 1;
        bgCtx.stroke();
      }

      // Measure visible snow ledges on desktop only (mobile keeps stable base accumulation with zero scroll desync)
      const visibleLedges: { ledge: LedgeSurface; rect: DOMRect }[] = [];
      if (hasParticles && activeEffect === 'snow' && !isCompact) {
        for (let i = 0; i < ledges.length; i++) {
          const ledge = ledges[i];
          const rect = ledge.el.getBoundingClientRect();
          if (
            rect.width > 36 &&
            rect.width < w * 0.96 &&
            rect.height > 12 &&
            rect.top > 36 &&
            rect.top < h + 16 &&
            rect.right > 0 &&
            rect.left < w &&
            isLedgeVisible(ledge.el)
          ) {
            if (Math.abs(rect.width - ledge.width) > 12) {
              const isCompactLedge = ledge.el.dataset.snowLedge === 'button' || rect.width <= 310;
              const cols = Math.max(2, Math.ceil(rect.width / BANK_STEP) + 1);
              const nextHeights = new Float32Array(cols);
              for (let k = 0; k < cols; k++) {
                const t = k / cols;
                nextHeights[k] = Math.sin(t * Math.PI) * (isCompactLedge ? 3.2 : 5.5);
              }
              ledge.heights = nextHeights;
              ledge.cols = cols;
              ledge.width = rect.width;
              ledge.maxH = isCompactLedge ? 11 : MAX_LEDGE_SNOW;
            }
            visibleLedges.push({ ledge, rect });
          }
        }
      }

      // 3D Perspective Particle Engine
      if (hasParticles) {
        const halfW = w * 0.5;
        const halfH = h * 0.5;
        const timeSec = now * 0.001;

        if (activeEffect === 'snow') {
          const sprite = isDark ? snowDarkSprite : snowLightSprite;
          const globalGust = Math.sin(timeSec * 0.35) * 20 + Math.cos(timeSec * 0.17) * 10;

          for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            const depthRatio = p.wz / FOV;
            const flutter = Math.sin(timeSec * p.flutterFreq + p.phase) * 22 * depthRatio;
            p.wx += (p.vx + globalGust * depthRatio + flutter * 0.55) * dt;
            p.wy += (p.vy + Math.cos(timeSec * 0.9 + p.phase) * 6 * depthRatio) * dt;
            p.wz += p.vz * dt;

            const halfFw = frustumHalfW(p.wz);
            const halfFh = frustumHalfH(p.wz);

            if (p.wz < Z_NEAR) {
              p.wz = Z_FAR;
              p.wx = (Math.random() * 2 - 1) * frustumHalfW(p.wz);
              p.wy = -frustumHalfH(p.wz);
            } else if (p.wy > halfFh) {
              // Land flake onto base snowbank at screen x
              const landScale = FOV / p.wz;
              const landX = halfW + (p.wx + cam.x) * landScale;
              if (landX >= 0 && landX <= w && baseCols > 0) {
                addSnowToBank(baseHeights, baseCols, landX, 0.22 + (1 - p.wz / Z_FAR) * 0.32, MAX_BASE_SNOW);
              }
              p.wy = -halfFh;
              p.wx = (Math.random() * 2 - 1) * halfFw;
            }
            if (p.wx < -halfFw * 1.1) p.wx = halfFw * 1.05;
            else if (p.wx > halfFw * 1.1) p.wx = -halfFw * 1.05;

            const scale = FOV / p.wz;
            const sx = halfW + (p.wx + cam.x) * scale;
            const sy = halfH + (p.wy + cam.y) * scale;

            // Check landing on visible card ledges
            let landedOnLedge = false;
            for (let l = 0; l < visibleLedges.length; l++) {
              const { ledge, rect } = visibleLedges[l];
              if (
                sx >= rect.left + 8 &&
                sx <= rect.right - 8 &&
                sy >= rect.top - 4 &&
                sy <= rect.top + 8
              ) {
                addSnowToBank(
                  ledge.heights,
                  ledge.cols,
                  sx - rect.left,
                  0.22 + (1 - p.wz / Z_FAR) * 0.28,
                  ledge.maxH
                );
                p.wy = -halfFh;
                p.wx = (Math.random() * 2 - 1) * halfFw;
                landedOnLedge = true;
                break;
              }
            }
            if (landedOnLedge) continue;

            if (sx < -32 || sx > w + 32 || sy < -32 || sy > h + 32) continue;

            const isForeground = p.wz < Z_MID;
            const target = isForeground ? fgCtx : bgCtx;
            const depthNorm = Math.min(1, Math.max(0.28, (Z_FAR - p.wz) / (Z_FAR - Z_NEAR)));
            const radius = p.baseSize * scale;
            const drawSize = radius * 2.75;

            target.globalAlpha = isForeground
              ? isDark
                ? Math.min(0.88, p.alpha * 0.88)
                : Math.min(0.92, p.alpha * 0.9)
              : isDark
              ? (0.38 + depthNorm * 0.56) * p.alpha
              : (0.48 + depthNorm * 0.46) * p.alpha;

            target.drawImage(sprite, sx - drawSize * 0.5, sy - drawSize * 0.5, drawSize, drawSize);
          }
          bgCtx.globalAlpha = 1;
          fgCtx.globalAlpha = 1;

          // Smooth height-maps periodically for organic snowdrift shapes
          if (frameCounter % 2 === 0) {
            relaxBank(baseHeights, baseCols);
            for (let l = 0; l < visibleLedges.length; l++) {
              relaxBank(visibleLedges[l].ledge.heights, visibleLedges[l].ledge.cols);
            }
          }

          // Interactive cursor scooping: hover over collected snow -> carves bank & grows snowball!
          if (fine && pointer.active && !reduce) {
            const px = pointer.x;
            const py = pointer.y;
            const moveSpeed = Math.hypot(pointer.vx, pointer.vy);
            let scooped = 0;

            // Check bottom base snowbank
            if (baseCols > 0) {
              const idx = Math.min(baseCols - 1, Math.max(0, Math.round(px / BANK_STEP)));
              const bankH = baseHeights[idx];
              if (bankH > 1.5 && py >= h - bankH - 22 && py <= h + 10) {
                scooped += carveBank(baseHeights, baseCols, px, 26);
              }
            }

            // Check visible card ledges
            for (let l = 0; l < visibleLedges.length; l++) {
              const { ledge, rect } = visibleLedges[l];
              if (px >= rect.left && px <= rect.right) {
                const localX = px - rect.left;
                const idx = Math.min(ledge.cols - 1, Math.max(0, Math.round(localX / BANK_STEP)));
                const bankH = ledge.heights[idx];
                if (bankH > 1.5 && py >= rect.top - bankH - 22 && py <= rect.top + 14) {
                  scooped += carveBank(ledge.heights, ledge.cols, localX, 24);
                }
              }
            }

            if (scooped > 0.25) {
              snowballRadius = Math.min(22, Math.max(5.5, snowballRadius + scooped * 0.28));
              lastScoopTime = now;
              if (moveSpeed > 25 && crumbs.length < 28) {
                for (let c = 0; c < 2; c++) {
                  crumbs.push({
                    x: px + (Math.random() - 0.5) * 14,
                    y: py - Math.random() * 6,
                    vx: (Math.random() - 0.5) * 90 + pointer.vx * 0.08,
                    vy: -(45 + Math.random() * 85),
                    r: 1.5 + Math.random() * 2.2,
                    alpha: 0.9,
                  });
                }
              }
            } else if (snowballRadius > 0 && now - lastScoopTime > 9000) {
              // Slowly melt unused snowball if untouched for 9s
              snowballRadius = Math.max(0, snowballRadius - 2.5 * dt);
            }
          }

          // Render snowdrifts on desktop card ledges & bottom screen base
          for (let l = 0; l < visibleLedges.length; l++) {
            const { ledge, rect } = visibleLedges[l];
            const inset = Math.min(16, rect.width * 0.045);
            drawSnowDrift(
              fgCtx,
              ledge.heights,
              ledge.cols,
              rect.left + inset,
              rect.top + 2,
              Math.max(12, rect.width - inset * 2),
              isDark,
              true
            );
          }
          if (baseCols > 0) {
            drawSnowDrift(fgCtx, baseHeights, baseCols, 0, h, w, isDark, false);
          }

          // Render thrown snowballs arcing with gravity & splashing back onto snowbanks
          for (let i = thrownBalls.length - 1; i >= 0; i--) {
            const tb = thrownBalls[i];
            tb.vy += 880 * dt;
            tb.x += tb.vx * dt;
            tb.y += tb.vy * dt;
            drawSnowball(fgCtx, tb.x, tb.y, tb.r, isDark);

            if (tb.y >= h - 6 || tb.x < -30 || tb.x > w + 30) {
              if (tb.x >= 0 && tb.x <= w && baseCols > 0) {
                addSnowToBank(baseHeights, baseCols, tb.x, tb.r * 0.65, MAX_BASE_SNOW);
                for (let c = 0; c < 7; c++) {
                  crumbs.push({
                    x: tb.x,
                    y: h - 8,
                    vx: (Math.random() - 0.5) * 160,
                    vy: -(80 + Math.random() * 140),
                    r: 1.8 + Math.random() * 2.5,
                    alpha: 0.95,
                  });
                }
              }
              thrownBalls.splice(i, 1);
            }
          }

          // Render kicked-up snow crumbs
          for (let i = crumbs.length - 1; i >= 0; i--) {
            const cm = crumbs[i];
            cm.vy += 420 * dt;
            cm.x += cm.vx * dt;
            cm.y += cm.vy * dt;
            cm.alpha -= 1.3 * dt;
            if (cm.alpha <= 0.02 || cm.y > h + 10) {
              crumbs.splice(i, 1);
              continue;
            }
            fgCtx.fillStyle = isDark
              ? `rgba(244, 248, 255, ${cm.alpha.toFixed(2)})`
              : `rgba(60, 92, 188, ${cm.alpha.toFixed(2)})`;
            fgCtx.beginPath();
            fgCtx.arc(cm.x, cm.y, cm.r, 0, Math.PI * 2);
            fgCtx.fill();
          }

          // Render active scooped snowball attached to cursor
          if (fine && pointer.active && snowballRadius > 1.5) {
            drawSnowball(fgCtx, pointer.x, pointer.y, snowballRadius, isDark);
          }
        } else if (activeEffect === 'rain') {
          for (let i = 0; i < particles.length; i++) {
            const p = particles[i];

            p.wx += p.vx * dt;
            p.wy += p.vy * dt;
            p.wz += p.vz * dt;

            const halfFw = frustumHalfW(p.wz);
            const halfFh = frustumHalfH(p.wz);

            if (p.wz < Z_NEAR) {
              p.wz = Z_FAR;
              p.wx = (Math.random() * 2 - 1) * frustumHalfW(p.wz);
              p.wy = -frustumHalfH(p.wz);
            } else if (p.wy > halfFh * 0.92) {
              if (p.wz < 680 && ripples.length < 24) {
                ripples.push({
                  wx: p.wx,
                  wy: halfFh * 0.88,
                  wz: p.wz,
                  r: 2,
                  maxR: 11 + (1 - p.wz / Z_FAR) * 12,
                  alpha: isDark ? 0.42 : 0.4,
                });
              }
              p.wy = -halfFh;
              p.wx = (Math.random() * 2 - 1) * halfFw;
            }
            if (p.wx > halfFw * 1.1) p.wx = -halfFw * 1.05;

            const s1 = FOV / p.wz;
            const x1 = halfW + (p.wx + cam.x) * s1;
            const y1 = halfH + (p.wy + cam.y) * s1;

            if (x1 < -40 || x1 > w + 40 || y1 < -40 || y1 > h + 40) continue;

            const streakLen = p.baseSize * s1;
            const slope = p.vx / Math.max(1, p.vy);
            const x0 = x1 - streakLen * slope;
            const y0 = y1 - streakLen;

            const isForeground = p.wz < Z_MID;
            const target = isForeground ? fgCtx : bgCtx;
            const depthNorm = Math.min(1, Math.max(0.2, (Z_FAR - p.wz) / (Z_FAR - Z_NEAR)));

            target.strokeStyle = isDark
              ? `rgba(147, 197, 253, ${(isForeground ? 0.34 : 0.16 + depthNorm * 0.36).toFixed(2)})`
              : `rgba(29, 53, 212, ${(isForeground ? 0.34 : 0.18 + depthNorm * 0.34).toFixed(2)})`;
            target.lineWidth = Math.max(0.7, s1 * 1.05);
            target.beginPath();
            target.moveTo(x1, y1);
            target.lineTo(x0, y0);
            target.stroke();
          }

          for (let i = ripples.length - 1; i >= 0; i--) {
            const rp = ripples[i];
            rp.r += 34 * dt;
            rp.alpha -= 0.78 * dt;
            if (rp.alpha <= 0.02 || rp.r >= rp.maxR) {
              ripples.splice(i, 1);
              continue;
            }
            const s = FOV / rp.wz;
            const sx = halfW + (rp.wx + cam.x) * s;
            const sy = Math.min(h - 8, halfH + (rp.wy + cam.y) * s);
            const rx = rp.r * s;
            const ry = rx * 0.28;
            bgCtx.strokeStyle = isDark
              ? `rgba(147, 197, 253, ${rp.alpha.toFixed(2)})`
              : `rgba(29, 53, 212, ${rp.alpha.toFixed(2)})`;
            bgCtx.lineWidth = Math.max(0.75, s * 0.85);
            bgCtx.beginPath();
            bgCtx.ellipse(sx, sy, rx, ry, 0, 0, Math.PI * 2);
            bgCtx.stroke();
          }
        } else {
          const sprite =
            activeTimeOfDay === 'evening' || activeTimeOfDay === 'afternoon'
              ? moteWarmSprite
              : moteCoolSprite;
          for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            const depthRatio = p.wz / FOV;
            const sway = Math.sin(timeSec * 0.8 + p.phase) * 18 * depthRatio;
            p.wx += (p.vx + sway * 0.35) * dt;
            p.wy += p.vy * dt;
            p.wz += p.vz * dt;

            const halfFw = frustumHalfW(p.wz);
            const halfFh = frustumHalfH(p.wz);

            if (p.wz < Z_NEAR) {
              p.wz = Z_FAR;
              p.wx = (Math.random() * 2 - 1) * frustumHalfW(p.wz);
              p.wy = (Math.random() * 2 - 1) * frustumHalfH(p.wz);
            } else if (p.wy < -halfFh) {
              p.wy = halfFh;
              p.wx = (Math.random() * 2 - 1) * halfFw;
            }

            const scale = FOV / p.wz;
            const sx = halfW + (p.wx + cam.x) * scale;
            const sy = halfH + (p.wy + cam.y) * scale;
            if (sx < -40 || sx > w + 40 || sy < -40 || sy > h + 40) continue;

            const isForeground = p.wz < Z_MID;
            const target = isForeground ? fgCtx : bgCtx;
            const depthAlpha = Math.min(0.72, Math.max(0.22, (Z_FAR - p.wz) / (Z_FAR - Z_NEAR)));
            const drawSize = p.baseSize * scale * 2.8;

            target.globalAlpha = isForeground ? depthAlpha * 0.65 : depthAlpha * 0.85;
            target.drawImage(
              sprite,
              sx - drawSize * 0.5,
              sy - drawSize * 0.5,
              drawSize,
              drawSize
            );
          }
          bgCtx.globalAlpha = 1;
          fgCtx.globalAlpha = 1;
        }
      }

      if (fine && pointer.active && !reduce) {
        const px = pointer.x;
        const py = pointer.y;

        bgCtx.save();
        bgCtx.beginPath();
        bgCtx.arc(px, py, SPOTLIGHT_R, 0, Math.PI * 2);
        bgCtx.clip();

        const glow = bgCtx.createRadialGradient(px, py, 0, px, py, SPOTLIGHT_R);
        glow.addColorStop(0, rgba(accent, isDark ? 0.08 : 0.055));
        glow.addColorStop(1, rgba(accent, 0));
        bgCtx.fillStyle = glow;
        bgCtx.fillRect(px - SPOTLIGHT_R, py - SPOTLIGHT_R, SPOTLIGHT_R * 2, SPOTLIGHT_R * 2);

        const gridGrad = bgCtx.createRadialGradient(px, py, 10, px, py, SPOTLIGHT_R);
        gridGrad.addColorStop(0, rgba(accent, isDark ? 0.22 : 0.16));
        gridGrad.addColorStop(0.65, rgba(accent, isDark ? 0.07 : 0.05));
        gridGrad.addColorStop(1, rgba(accent, 0));
        bgCtx.strokeStyle = gridGrad;
        bgCtx.lineWidth = 1;
        drawGridLines(bgCtx, px - SPOTLIGHT_R, py - SPOTLIGHT_R, px + SPOTLIGHT_R, py + SPOTLIGHT_R);
        bgCtx.restore();
      }

      if (keepAnimating && !document.hidden) {
        raf = requestAnimationFrame(drawScene);
      }
    };

    const scheduleDraw = () => {
      if (!raf && !document.hidden) {
        lastTime = performance.now();
        raf = requestAnimationFrame(drawScene);
      }
    };

    const resize = () => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      const isUrlBarOnlyResize = w > 0 && nextW === w && nextW < 768 && Math.abs(nextH - h) < 130;

      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = nextW;
      h = nextH;
      for (const [c, cCtx] of [
        [bgCanvas, bgCtx],
        [fgCanvas, fgCtx],
      ] as const) {
        c.width = Math.floor(w * dpr);
        c.height = Math.floor(h * dpr);
        c.style.width = `${w}px`;
        c.style.height = `${h}px`;
        cCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      rebuildGridCache();
      if (!isUrlBarOnlyResize) {
        seedParticles(activeEffect);
      }
      scheduleDraw();
    };
    resize();

    const observer = new MutationObserver(() => {
      syncThemeColors();
      rebuildGridCache();
      scheduleDraw();
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    const onAtmosphereChange = (e: Event) => {
      const custom = e as CustomEvent<AtmosphereMode>;
      mode = custom.detail ?? getStoredAtmosphereMode();
      syncAtmosphere();
      scheduleDraw();
    };

    const clockInterval = window.setInterval(() => {
      syncAtmosphere();
    }, 60_000);

    const onVisibility = () => {
      if (!document.hidden) scheduleDraw();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      if (!pointer.active) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.prevX = e.clientX;
        pointer.prevY = e.clientY;
        pointer.active = true;
      }
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      scheduleDraw();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      if (activeEffect === 'snow' && snowballRadius > 4 && !reduce) {
        const targetEl = e.target as HTMLElement | null;
        if (targetEl && targetEl.closest('a, button, input, textarea, select')) return;
        thrownBalls.push({
          x: pointer.x,
          y: pointer.y,
          vx: Math.max(-420, Math.min(420, pointer.vx * 0.45)),
          vy: -260 + Math.max(-280, Math.min(120, pointer.vy * 0.35)),
          r: snowballRadius,
        });
        snowballRadius = 0;
        scheduleDraw();
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
      scheduleDraw();
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener(ATMOSPHERE_EVENT, onAtmosphereChange);
    document.addEventListener('visibilitychange', onVisibility);
    if (fine) {
      window.addEventListener('scroll', scheduleDraw, { passive: true });
    }
    if (fine && !reduce) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerdown', onPointerDown, { passive: true });
      document.documentElement.addEventListener('pointerleave', onPointerLeave);
    }

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.clearInterval(clockInterval);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener(ATMOSPHERE_EVENT, onAtmosphereChange);
      document.removeEventListener('visibilitychange', onVisibility);
      if (fine) {
        window.removeEventListener('scroll', scheduleDraw);
      }
      if (fine && !reduce) {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerdown', onPointerDown);
        document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      }
    };
  }, []);

  return (
    <>
      <canvas
        ref={bgCanvasRef}
        aria-hidden="true"
        className="fixed inset-0 z-[1] pointer-events-none"
      />
      <canvas
        ref={fgCanvasRef}
        aria-hidden="true"
        className="fixed inset-0 z-[30] pointer-events-none"
      />
    </>
  );
}
