'use client';

import React, { useEffect, useRef } from 'react';
import { hasFinePointer, prefersReducedMotion } from '@/lib/lenis';

interface RGB {
  r: number;
  g: number;
  b: number;
}

function parseColor(raw: string, fallback: RGB): RGB {
  const s = raw.trim();
  if (s.startsWith('#')) {
    const hex = s.slice(1);
    const full = hex.length === 3 ? hex.split('').map((c) => c + c).join('') : hex;
    if (full.length === 6) {
      const n = parseInt(full, 16);
      if (!Number.isNaN(n)) return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
    }
  }
  const m = s.match(/rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/i);
  if (m) return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]) };
  return fallback;
}

const rgba = (c: RGB, a: number) => `rgba(${c.r}, ${c.g}, ${c.b}, ${a})`;

export function AmbientBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduce = prefersReducedMotion();
    const fine = hasFinePointer();

    let accent: RGB = { r: 36, g: 58, b: 216 };
    let ink: RGB = { r: 28, g: 29, b: 27 };
    let isDark = false;

    const syncThemeColors = () => {
      const root = document.documentElement;
      const styles = getComputedStyle(root);
      isDark = root.classList.contains('dark');
      accent = parseColor(styles.getPropertyValue('--accent-primary'), accent);
      ink = parseColor(styles.getPropertyValue('--text-primary'), ink);
    };
    syncThemeColors();

    const observer = new MutationObserver(() => {
      syncThemeColors();
      if (reduce) start();
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    let w = 0;
    let h = 0;
    const pointer = { targetX: -999, targetY: -999, x: -999, y: -999, active: false };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      if (!pointer.active) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
      }
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const GRID = 44;
    const SPOTLIGHT_R = 230;
    const CONTOUR_COUNT = 6;
    let raf = 0;
    let phase = 0;
    let lastTime = performance.now();

    const drawGridLines = (x0: number, y0: number, x1: number, y1: number) => {
      const startX = Math.floor(x0 / GRID) * GRID;
      const startY = Math.floor(y0 / GRID) * GRID;
      ctx.beginPath();
      for (let x = startX; x <= x1; x += GRID) {
        ctx.moveTo(x + 0.5, y0);
        ctx.lineTo(x + 0.5, y1);
      }
      for (let y = startY; y <= y1; y += GRID) {
        ctx.moveTo(x0, y + 0.5);
        ctx.lineTo(x1, y + 0.5);
      }
      ctx.stroke();
    };

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (!reduce) phase += dt * 0.28;

      if (pointer.active) {
        const ease = 1 - Math.exp(-dt * 10);
        pointer.x += (pointer.targetX - pointer.x) * ease;
        pointer.y += (pointer.targetY - pointer.y) * ease;
      }

      ctx.clearRect(0, 0, w, h);

      // Idea 2A: Subtle architectural draft grid across canvas
      ctx.lineWidth = 1;
      ctx.strokeStyle = rgba(ink, isDark ? 0.045 : 0.04);
      drawGridLines(0, 0, w, h);

      // Idea 3: Slow Topographic Silk Contour Lines
      const scrollPhase = window.scrollY * 0.0012;
      const step = Math.max(24, Math.floor(w / 42));
      for (let i = 0; i < CONTOUR_COUNT; i++) {
        const baseY = h * (0.14 + (i / (CONTOUR_COUNT - 1)) * 0.72);
        const useAccent = i % 2 === 1;
        ctx.beginPath();
        for (let x = 0; x <= w + step; x += step) {
          const wave =
            Math.sin(x * 0.0022 + phase + scrollPhase + i * 0.95) * 34 +
            Math.cos(x * 0.0046 - phase * 0.65 + scrollPhase * 0.6 + i * 1.45) * 16;
          const y = baseY + wave;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = useAccent
          ? rgba(accent, isDark ? 0.14 : 0.11)
          : rgba(ink, isDark ? 0.08 : 0.065);
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Idea 2B: Cursor-Lit Cobalt Blueprint Spotlight
      if (fine && pointer.active) {
        const px = pointer.x;
        const py = pointer.y;

        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, SPOTLIGHT_R, 0, Math.PI * 2);
        ctx.clip();

        const glow = ctx.createRadialGradient(px, py, 0, px, py, SPOTLIGHT_R);
        glow.addColorStop(0, rgba(accent, isDark ? 0.09 : 0.065));
        glow.addColorStop(1, rgba(accent, 0));
        ctx.fillStyle = glow;
        ctx.fillRect(px - SPOTLIGHT_R, py - SPOTLIGHT_R, SPOTLIGHT_R * 2, SPOTLIGHT_R * 2);

        const gridGrad = ctx.createRadialGradient(px, py, 10, px, py, SPOTLIGHT_R);
        gridGrad.addColorStop(0, rgba(accent, isDark ? 0.24 : 0.19));
        gridGrad.addColorStop(0.65, rgba(accent, isDark ? 0.08 : 0.06));
        gridGrad.addColorStop(1, rgba(accent, 0));
        ctx.strokeStyle = gridGrad;
        ctx.lineWidth = 1;
        drawGridLines(px - SPOTLIGHT_R, py - SPOTLIGHT_R, px + SPOTLIGHT_R, py + SPOTLIGHT_R);

        // Crisp + vertex crosshairs right near pointer
        const xStart = Math.floor((px - 110) / GRID) * GRID;
        const yStart = Math.floor((py - 110) / GRID) * GRID;
        ctx.strokeStyle = rgba(accent, isDark ? 0.26 : 0.22);
        ctx.beginPath();
        for (let gx = xStart; gx <= px + 110; gx += GRID) {
          for (let gy = yStart; gy <= py + 110; gy += GRID) {
            if (Math.hypot(gx - px, gy - py) <= 115) {
              ctx.moveTo(gx - 3.5, gy + 0.5);
              ctx.lineTo(gx + 4.5, gy + 0.5);
              ctx.moveTo(gx + 0.5, gy - 3.5);
              ctx.lineTo(gx + 0.5, gy + 4.5);
            }
          }
        }
        ctx.stroke();

        ctx.restore();
      }

      if (!reduce && !document.hidden) {
        raf = requestAnimationFrame(renderFrame);
      } else {
        raf = 0;
      }
    };

    const start = () => {
      if (!raf) {
        lastTime = performance.now();
        raf = requestAnimationFrame(renderFrame);
      }
    };

    const onVisibility = () => {
      if (!document.hidden && !reduce) start();
    };

    const onScroll = () => {
      if (reduce) start();
    };

    start();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    if (fine) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onPointerLeave);
    }

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      if (fine) {
        window.removeEventListener('pointermove', onPointerMove);
        document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[1] pointer-events-none"
    />
  );
}
