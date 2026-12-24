'use client';

import React, { useEffect, useRef } from 'react';
import { hasFinePointer, prefersReducedMotion } from '@/lib/lenis';
import { parseCssRgb, type RgbTuple } from '@/lib/utils';

const rgba = (c: RgbTuple, a: number) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;

export function AmbientBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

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
    const pointer = { targetX: -999, targetY: -999, x: -999, y: -999, active: false };
    const GRID = 48;
    const SPOTLIGHT_R = 210;
    const CONTOUR_COUNT = 5;
    let raf = 0;
    let lastTime = performance.now();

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
      gridCtx.strokeStyle = rgba(ink, isDark ? 0.045 : 0.038);
      drawGridLines(gridCtx, 0, 0, w, h);
    };

    const drawScene = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      let keepAnimating = false;
      if (pointer.active && !reduce) {
        const ease = 1 - Math.exp(-dt * 12);
        const dx = pointer.targetX - pointer.x;
        const dy = pointer.targetY - pointer.y;
        pointer.x += dx * ease;
        pointer.y += dy * ease;
        if (Math.hypot(dx, dy) > 0.5) keepAnimating = true;
      }

      ctx.clearRect(0, 0, w, h);

      if (gridCanvas.width > 0) {
        ctx.drawImage(gridCanvas, 0, 0, w, h);
      }

      const scrollPhase = window.scrollY * 0.001;
      const step = Math.max(28, Math.floor(w / 36));
      for (let i = 0; i < CONTOUR_COUNT; i++) {
        const baseY = h * (0.15 + (i / (CONTOUR_COUNT - 1)) * 0.7);
        const useAccent = i % 2 === 1;
        ctx.beginPath();
        for (let x = 0; x <= w + step; x += step) {
          const wave =
            Math.sin(x * 0.002 + scrollPhase + i * 0.95) * 30 +
            Math.cos(x * 0.0042 + scrollPhase * 0.6 + i * 1.4) * 14;
          const y = baseY + wave;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = useAccent
          ? rgba(accent, isDark ? 0.12 : 0.085)
          : rgba(ink, isDark ? 0.07 : 0.055);
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      if (fine && pointer.active && !reduce) {
        const px = pointer.x;
        const py = pointer.y;

        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, SPOTLIGHT_R, 0, Math.PI * 2);
        ctx.clip();

        const glow = ctx.createRadialGradient(px, py, 0, px, py, SPOTLIGHT_R);
        glow.addColorStop(0, rgba(accent, isDark ? 0.08 : 0.055));
        glow.addColorStop(1, rgba(accent, 0));
        ctx.fillStyle = glow;
        ctx.fillRect(px - SPOTLIGHT_R, py - SPOTLIGHT_R, SPOTLIGHT_R * 2, SPOTLIGHT_R * 2);

        const gridGrad = ctx.createRadialGradient(px, py, 10, px, py, SPOTLIGHT_R);
        gridGrad.addColorStop(0, rgba(accent, isDark ? 0.22 : 0.16));
        gridGrad.addColorStop(0.65, rgba(accent, isDark ? 0.07 : 0.05));
        gridGrad.addColorStop(1, rgba(accent, 0));
        ctx.strokeStyle = gridGrad;
        ctx.lineWidth = 1;
        drawGridLines(ctx, px - SPOTLIGHT_R, py - SPOTLIGHT_R, px + SPOTLIGHT_R, py + SPOTLIGHT_R);
        ctx.restore();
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
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rebuildGridCache();
      scheduleDraw();
    };
    resize();

    const observer = new MutationObserver(() => {
      syncThemeColors();
      rebuildGridCache();
      scheduleDraw();
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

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
    if (fine) {
      window.addEventListener('scroll', scheduleDraw, { passive: true });
    }
    if (fine && !reduce) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onPointerLeave);
    }

    return () => {
      if (raf) cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener('resize', resize);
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
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[1] pointer-events-none"
    />
  );
}
