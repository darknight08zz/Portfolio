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
const Z_MID = 380;
const Z_FAR = 980;

interface Particle3D {
  wx: number;
  wy: number;
  wz: number;
  vz: number;
  vy: number;
  vx: number;
  spin: number;
  spinSpeed: number;
  tilt: number;
  tiltSpeed: number;
  phase: number;
  flutterFreq: number;
  baseSize: number;
  kind: number; // 0 = soft puff, 1 = crystal star, 2 = bokeh orb
}

interface Ripple3D {
  wx: number;
  wy: number;
  wz: number;
  r: number;
  maxR: number;
  alpha: number;
}

function createSoftSprite(core: string, mid: string, outer: string = 'rgba(255,255,255,0)'): HTMLCanvasElement {
  const size = 48;
  const sprite = document.createElement('canvas');
  sprite.width = size;
  sprite.height = size;
  const sCtx = sprite.getContext('2d');
  if (sCtx) {
    const half = size / 2;
    const grad = sCtx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, core);
    grad.addColorStop(0.38, mid);
    grad.addColorStop(0.74, outer);
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    sCtx.fillStyle = grad;
    sCtx.beginPath();
    sCtx.arc(half, half, half, 0, Math.PI * 2);
    sCtx.fill();
  }
  return sprite;
}

function createSnowFlakeStamp(strokeColor: string, rimGlow: string): HTMLCanvasElement {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 1, half, half, half * 0.9);
    grad.addColorStop(0, rimGlow);
    grad.addColorStop(0.55, rimGlow);
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(half, half, half * 0.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = strokeColor;
    ctx.lineCap = 'round';
    ctx.lineWidth = 2.4;
    const radius = half * 0.68;

    ctx.beginPath();
    for (let arm = 0; arm < 3; arm++) {
      const angle = (arm * Math.PI) / 3;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      ctx.moveTo(half - cos * radius, half - sin * radius);
      ctx.lineTo(half + cos * radius, half + sin * radius);

      for (const dir of [1, -1]) {
        const bx = half + cos * radius * 0.56 * dir;
        const by = half + sin * radius * 0.56 * dir;
        const branch = radius * 0.34;
        const a1 = angle + 0.62;
        const a2 = angle - 0.62;
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a1) * branch * dir, by + Math.sin(a1) * branch * dir);
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a2) * branch * dir, by + Math.sin(a2) * branch * dir);
      }
    }
    ctx.stroke();
  }
  return canvas;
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

    // Dark theme: crisp white & ice-blue snowfall
    const snowDarkPuff = createSoftSprite(
      'rgba(255, 255, 255, 0.98)',
      'rgba(214, 230, 255, 0.65)',
      'rgba(175, 208, 255, 0.14)'
    );
    const snowDarkCrystal = createSnowFlakeStamp(
      'rgba(244, 249, 255, 0.96)',
      'rgba(195, 222, 255, 0.38)'
    );

    // Light theme: high-contrast icy sapphire/cobalt snow so flakes read vividly on warm stone
    const snowLightPuff = createSoftSprite(
      'rgba(38, 68, 178, 0.92)',
      'rgba(78, 112, 218, 0.56)',
      'rgba(140, 168, 240, 0.14)'
    );
    const snowLightCrystal = createSnowFlakeStamp(
      'rgba(29, 53, 212, 0.95)',
      'rgba(255, 255, 255, 0.85)'
    );

    const moteWarmSprite = createSoftSprite('rgba(245, 185, 86, 0.92)', 'rgba(229, 149, 52, 0.32)');
    const moteCoolSprite = createSoftSprite('rgba(95, 125, 235, 0.86)', 'rgba(65, 95, 210, 0.28)');

    const pointer = { targetX: -999, targetY: -999, x: -999, y: -999, active: false };
    const cam = { x: 0, y: 0 };
    const GRID = 48;
    const SPOTLIGHT_R = 210;
    const CONTOUR_COUNT = 5;

    let mode: AtmosphereMode = getStoredAtmosphereMode();
    let activeEffect: AtmosphereEffect = 'off';
    let activeTimeOfDay: TimeOfDay = 'night';
    let particles: Particle3D[] = [];
    let ripples: Ripple3D[] = [];

    let raf = 0;
    let lastTime = performance.now();
    let lastMobileDraw = 0;

    // Frustum bounds at depth wz so 100% of particles stay inside the visible viewport
    const frustumHalfW = (wz: number) => Math.max(w, 360) * 0.56 * (wz / FOV);
    const frustumHalfH = (wz: number) => Math.max(h, 480) * 0.56 * (wz / FOV);

    const spawnParticle = (effect: AtmosphereEffect, randomY = true): Particle3D => {
      const wz = Z_NEAR + Math.random() * (Z_FAR - Z_NEAR);
      const halfFw = frustumHalfW(wz);
      const halfFh = frustumHalfH(wz);
      const mass = 0.55 + Math.random() * 0.95;
      const roll = Math.random();
      return {
        wx: (Math.random() * 2 - 1) * halfFw,
        wy: randomY ? (Math.random() * 2 - 1) * halfFh : -halfFh * 1.05,
        wz,
        vz:
          effect === 'snow'
            ? -(20 + Math.random() * 44)
            : effect === 'rain'
            ? -(24 + Math.random() * 40)
            : -(16 + Math.random() * 28),
        vy:
          effect === 'snow'
            ? (46 + Math.random() * 54) * mass * (wz / FOV) * 0.68
            : effect === 'rain'
            ? (660 + Math.random() * 420) * (wz / FOV) * 0.7
            : -(18 + Math.random() * 26) * (wz / FOV) * 0.7,
        vx:
          effect === 'snow'
            ? (Math.random() - 0.5) * 32 * (wz / FOV) * 0.7
            : effect === 'rain'
            ? (105 + Math.random() * 45) * (wz / FOV) * 0.7
            : (Math.random() - 0.5) * 24 * (wz / FOV) * 0.7,
        spin: Math.random() * Math.PI * 2,
        spinSpeed: (Math.random() - 0.5) * 2.2,
        tilt: Math.random() * Math.PI * 2,
        tiltSpeed: 0.9 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
        flutterFreq: 0.75 + Math.random() * 1.45,
        baseSize:
          effect === 'snow'
            ? 3.8 + Math.random() * 5.2
            : effect === 'rain'
            ? 15 + Math.random() * 18
            : 3.0 + Math.random() * 4.2,
        kind: roll < 0.28 ? 1 : roll < 0.46 ? 2 : 0,
      };
    };

    const seedParticles = (effect: AtmosphereEffect) => {
      if (reduce || effect === 'off' || w === 0 || h === 0) {
        particles = [];
        ripples = [];
        fgCtx.clearRect(0, 0, w, h);
        return;
      }
      const isCompact = w < 768 || !fine;
      const count =
        effect === 'rain'
          ? isCompact
            ? 56
            : 130
          : effect === 'snow'
          ? isCompact
            ? 95
            : 260
          : isCompact
          ? 28
          : 60;

      particles = Array.from({ length: count }, () => spawnParticle(effect, true));
      ripples = [];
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

      if (isCompact && hasParticles && now - lastMobileDraw < 32) {
        raf = requestAnimationFrame(drawScene);
        return;
      }
      lastMobileDraw = now;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      let keepAnimating = hasParticles;
      if (pointer.active && !reduce) {
        const ease = 1 - Math.exp(-dt * 12);
        const dx = pointer.targetX - pointer.x;
        const dy = pointer.targetY - pointer.y;
        pointer.x += dx * ease;
        pointer.y += dy * ease;
        if (Math.hypot(dx, dy) > 0.5) keepAnimating = true;
      }

      const targetCamX = fine && pointer.active ? -(pointer.x - w * 0.5) * 0.28 : 0;
      const targetCamY =
        (fine && pointer.active ? -(pointer.y - h * 0.5) * 0.16 : 0) - (window.scrollY % 2400) * 0.025;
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
              ? 'rgba(96, 165, 250, 0.075)'
              : 'rgba(29, 53, 212, 0.045)'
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

      // 3D Perspective Particle Engine (split across background z-[1] & foreground z-[30])
      if (hasParticles) {
        const halfW = w * 0.5;
        const halfH = h * 0.5;
        const timeSec = now * 0.001;

        if (activeEffect === 'snow') {
          const puffSprite = isDark ? snowDarkPuff : snowLightPuff;
          const crystalSprite = isDark ? snowDarkCrystal : snowLightCrystal;
          const globalGust = Math.sin(timeSec * 0.35) * 26 + Math.cos(timeSec * 0.17) * 14;

          for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            const depthRatio = p.wz / FOV;
            const flutter = Math.sin(timeSec * p.flutterFreq + p.phase) * 28 * depthRatio;
            p.wx += (p.vx + (globalGust * depthRatio) + flutter * 0.55) * dt;
            p.wy += (p.vy + Math.cos(timeSec * 0.9 + p.phase) * 8 * depthRatio) * dt;
            p.wz += p.vz * dt;
            p.spin += p.spinSpeed * dt;
            p.tilt += p.tiltSpeed * dt;

            const halfFw = frustumHalfW(p.wz);
            const halfFh = frustumHalfH(p.wz);

            if (p.wz < Z_NEAR) {
              p.wz = Z_FAR;
              const nfW = frustumHalfW(p.wz);
              const nfH = frustumHalfH(p.wz);
              p.wx = (Math.random() * 2 - 1) * nfW;
              p.wy = -nfH;
            } else if (p.wy > halfFh) {
              p.wy = -halfFh;
              p.wx = (Math.random() * 2 - 1) * halfFw;
            }
            if (p.wx < -halfFw * 1.1) p.wx = halfFw * 1.05;
            else if (p.wx > halfFw * 1.1) p.wx = -halfFw * 1.05;

            const scale = FOV / p.wz;
            const sx = halfW + (p.wx + cam.x) * scale;
            const sy = halfH + (p.wy + cam.y) * scale;

            if (sx < -64 || sx > w + 64 || sy < -64 || sy > h + 64) continue;

            const isForeground = p.wz < Z_MID;
            const target = isForeground ? fgCtx : bgCtx;
            const depthNorm = Math.min(1, Math.max(0.28, (Z_FAR - p.wz) / (Z_FAR - Z_NEAR)));
            const radius = p.baseSize * scale;

            if (p.kind === 1 && radius > 3.0) {
              const tiltScaleY = 0.42 + 0.58 * Math.abs(Math.cos(p.tilt));
              const drawSize = radius * 3.5;
              target.save();
              target.translate(sx, sy);
              target.rotate(p.spin);
              target.scale(1, tiltScaleY);
              target.globalAlpha = isForeground
                ? isDark
                  ? 0.72
                  : 0.85
                : isDark
                ? 0.46 + depthNorm * 0.48
                : 0.56 + depthNorm * 0.38;
              target.drawImage(crystalSprite, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
              target.restore();
            } else {
              const bokehBoost = p.kind === 2 && isForeground ? 1.5 : 1;
              const drawSize = radius * 2.9 * bokehBoost;
              const baseAlpha =
                p.kind === 2 && isForeground
                  ? isDark
                    ? 0.42
                    : 0.52
                  : isForeground
                  ? isDark
                    ? 0.68
                    : 0.82
                  : isDark
                  ? 0.4 + depthNorm * 0.54
                  : 0.54 + depthNorm * 0.42;

              target.globalAlpha = baseAlpha;
              target.drawImage(
                puffSprite,
                sx - drawSize * 0.5,
                sy - drawSize * 0.5,
                drawSize,
                drawSize
              );
            }
          }
          bgCtx.globalAlpha = 1;
          fgCtx.globalAlpha = 1;
        } else if (activeEffect === 'rain') {
          for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            const prevWx = p.wx;
            const prevWy = p.wy;
            const prevWz = p.wz;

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
                  alpha: isDark ? 0.44 : 0.42,
                });
              }
              p.wy = -halfFh;
              p.wx = (Math.random() * 2 - 1) * halfFw;
            }
            if (p.wx > halfFw * 1.1) p.wx = -halfFw * 1.05;

            const s1 = FOV / p.wz;
            const s0 = FOV / Math.max(Z_NEAR, prevWz - p.vz * 0.018);
            const x1 = halfW + (p.wx + cam.x) * s1;
            const y1 = halfH + (p.wy + cam.y) * s1;
            const x0 = halfW + (prevWx - p.vx * 0.022 + cam.x) * s0;
            const y0 = halfH + (prevWy - p.vy * 0.024 + cam.y) * s0;

            if (x1 < -40 || x1 > w + 40 || y1 < -40 || y1 > h + 40) continue;

            const isForeground = p.wz < Z_MID;
            const target = isForeground ? fgCtx : bgCtx;
            const depthNorm = Math.min(1, Math.max(0.2, (Z_FAR - p.wz) / (Z_FAR - Z_NEAR)));

            target.strokeStyle = isDark
              ? `rgba(147, 197, 253, ${(isForeground ? 0.38 : 0.18 + depthNorm * 0.4).toFixed(2)})`
              : `rgba(29, 53, 212, ${(isForeground ? 0.38 : 0.2 + depthNorm * 0.36).toFixed(2)})`;
            target.lineWidth = Math.max(0.75, s1 * 1.2);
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
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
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
      seedParticles(activeEffect);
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
        pointer.active = true;
      }
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      scheduleDraw();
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
