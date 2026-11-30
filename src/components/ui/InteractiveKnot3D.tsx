'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useTheme } from 'next-themes';
import { prefersReducedMotion } from '@/lib/lenis';

interface RingPoint {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
}

interface ProjectedQuad {
  pts: [number, number][];
  z: number;
  fill: string;
}

/**
 * Zero-dependency 3D parametric torus knot renderer on HTML5 Canvas.
 * Supports pointer drag-to-orbit, smooth hover inertia, and reduced-motion.
 */
export function InteractiveKnot3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawFrameRef = useRef<(() => void) | null>(null);
  const { resolvedTheme } = useTheme();
  const [isDragging, setIsDragging] = useState(false);

  const stateRef = useRef({
    rotX: 0.42,
    rotY: -0.55,
    velX: 0,
    velY: 0.0045,
    dragging: false,
    lastX: 0,
    lastY: 0,
    hoverX: 0,
    hoverY: 0,
    scrollTarget: 0,
    scrollCurrent: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduce = prefersReducedMotion();

    const onScroll = () => {
      if (reduce) return;
      const progress = Math.min(Math.max(window.scrollY / Math.max(window.innerHeight, 600), 0), 1);
      stateRef.current.scrollTarget = progress * 1.15;
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    // Precompute parametric (p=2, q=3) trefoil torus knot tube mesh
    const U_STEPS = 108;
    const V_STEPS = 16;
    const R_MAJOR = 1.08;
    const R_MINOR = 0.42;
    const TUBE_R = 0.31;

    const knotPoint = (t: number) => {
      const p = 2;
      const q = 3;
      const cosQt = Math.cos(q * t);
      const sinQt = Math.sin(q * t);
      const cosPt = Math.cos(p * t);
      const sinPt = Math.sin(p * t);
      const r = R_MAJOR + R_MINOR * cosQt;
      return {
        x: r * cosPt,
        y: r * sinPt,
        z: R_MINOR * sinQt * 1.35,
      };
    };

    const normalize = (x: number, y: number, z: number) => {
      const len = Math.hypot(x, y, z) || 1;
      return { x: x / len, y: y / len, z: z / len };
    };

    const rings: RingPoint[][] = [];
    for (let i = 0; i < U_STEPS; i++) {
      const t = (i / U_STEPS) * Math.PI * 2;
      const dt = 0.01;
      const p0 = knotPoint(t);
      const p1 = knotPoint(t + dt);
      const tangent = normalize(p1.x - p0.x, p1.y - p0.y, p1.z - p0.z);

      const up = Math.abs(tangent.y) < 0.92 ? { x: 0, y: 1, z: 0 } : { x: 1, y: 0, z: 0 };
      const binormal = normalize(
        tangent.y * up.z - tangent.z * up.y,
        tangent.z * up.x - tangent.x * up.z,
        tangent.x * up.y - tangent.y * up.x
      );
      const normal = normalize(
        binormal.y * tangent.z - binormal.z * tangent.y,
        binormal.z * tangent.x - binormal.x * tangent.z,
        binormal.x * tangent.y - binormal.y * tangent.x
      );

      const ring: RingPoint[] = [];
      for (let j = 0; j < V_STEPS; j++) {
        const phi = (j / V_STEPS) * Math.PI * 2;
        const c = Math.cos(phi);
        const s = Math.sin(phi);
        const nx = normal.x * c + binormal.x * s;
        const ny = normal.y * c + binormal.y * s;
        const nz = normal.z * c + binormal.z * s;
        ring.push({
          x: p0.x + TUBE_R * nx,
          y: p0.y + TUBE_R * ny,
          z: p0.z + TUBE_R * nz,
          nx,
          ny,
          nz,
        });
      }
      rings.push(ring);
    }

    let animId = 0;
    const isDark = resolvedTheme === 'dark';

    const drawScene = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(rect.width, 280);
      const h = Math.max(rect.height, 280);

      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const st = stateRef.current;
      if (!st.dragging) {
        const baseSpin = reduce ? 0.0012 : 0.0045;
        st.rotY += st.velY + st.hoverX * 0.006;
        st.rotX += st.velX + st.hoverY * 0.003;
        st.velX *= 0.94;
        st.velY = st.velY * 0.96 + baseSpin * 0.04;
        st.scrollCurrent += (st.scrollTarget - st.scrollCurrent) * 0.08;
      }

      // Soft studio contact shadow underneath knot
      const shadowGrad = ctx.createRadialGradient(w * 0.5, h * 0.84, 8, w * 0.5, h * 0.84, w * 0.34);
      shadowGrad.addColorStop(0, isDark ? 'rgba(0, 0, 0, 0.55)' : 'rgba(28, 29, 27, 0.22)');
      shadowGrad.addColorStop(0.55, isDark ? 'rgba(0, 0, 0, 0.22)' : 'rgba(28, 29, 27, 0.08)');
      shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.save();
      ctx.translate(0, h * 0.84);
      ctx.scale(1, 0.24);
      ctx.translate(0, -h * 0.84);
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.84, w * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const cosX = Math.cos(st.rotX + st.scrollCurrent * 0.45);
      const sinX = Math.sin(st.rotX + st.scrollCurrent * 0.45);
      const cosY = Math.cos(st.rotY + st.scrollCurrent);
      const sinY = Math.sin(st.rotY + st.scrollCurrent);

      const scale = Math.min(w, h) * 0.265;
      const camDist = 5.2;
      const cx = w * 0.5;
      const cy = h * 0.46;

      const rotateVec = (vx: number, vy: number, vz: number) => {
        const x1 = vx * cosY + vz * sinY;
        const z1 = -vx * sinY + vz * cosY;
        const y2 = vy * cosX - z1 * sinX;
        const z2 = vy * sinX + z1 * cosX;
        return { x: x1, y: y2, z: z2 };
      };

      const projectedRings = rings.map((ring) =>
        ring.map((pt) => {
          const p = rotateVec(pt.x, pt.y, pt.z);
          const n = rotateVec(pt.nx, pt.ny, pt.nz);
          const persp = camDist / (camDist - p.z);
          return {
            sx: cx + p.x * scale * persp,
            sy: cy + p.y * scale * persp,
            z: p.z,
            nx: n.x,
            ny: n.y,
            nz: n.z,
          };
        })
      );

      const lx = -0.52;
      const ly = -0.66;
      const lz = 0.54;

      const quads: ProjectedQuad[] = [];
      for (let i = 0; i < U_STEPS; i++) {
        const nextI = (i + 1) % U_STEPS;
        for (let j = 0; j < V_STEPS; j++) {
          const nextJ = (j + 1) % V_STEPS;
          const a = projectedRings[i][j];
          const b = projectedRings[nextI][j];
          const c = projectedRings[nextI][nextJ];
          const d = projectedRings[i][nextJ];

          const cross = (b.sx - a.sx) * (c.sy - a.sy) - (b.sy - a.sy) * (c.sx - a.sx);
          if (cross >= 0) continue;

          const avgZ = (a.z + b.z + c.z + d.z) * 0.25;
          const nx = (a.nx + b.nx + c.nx + d.nx) * 0.25;
          const ny = (a.ny + b.ny + c.ny + d.ny) * 0.25;
          const nz = (a.nz + b.nz + c.nz + d.nz) * 0.25;

          const diff = Math.max(0, nx * lx + ny * ly + nz * lz);
          const hx = lx;
          const hy = ly;
          const hz = lz + 1;
          const hLen = Math.hypot(hx, hy, hz) || 1;
          const spec = Math.pow(Math.max(0, (nx * hx + ny * hy + nz * hz) / hLen), 24);
          const rim = Math.pow(1 - Math.max(0, nz), 2.2) * 0.24;

          const baseR = isDark ? 42 : 24;
          const baseG = isDark ? 72 : 44;
          const baseB = isDark ? 210 : 184;

          const r = Math.min(255, Math.round(baseR + diff * 46 + spec * 155 + rim * 28));
          const g = Math.min(255, Math.round(baseG + diff * 64 + spec * 168 + rim * 40));
          const bCol = Math.min(255, Math.round(baseB + diff * 65 + spec * 70 + rim * 55));

          quads.push({
            pts: [
              [a.sx, a.sy],
              [b.sx, b.sy],
              [c.sx, c.sy],
              [d.sx, d.sy],
            ],
            z: avgZ,
            fill: `rgb(${r},${g},${bCol})`,
          });
        }
      }

      quads.sort((q1, q2) => q1.z - q2.z);

      for (const q of quads) {
        ctx.fillStyle = q.fill;
        ctx.strokeStyle = q.fill;
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(q.pts[0][0], q.pts[0][1]);
        ctx.lineTo(q.pts[1][0], q.pts[1][1]);
        ctx.lineTo(q.pts[2][0], q.pts[2][1]);
        ctx.lineTo(q.pts[3][0], q.pts[3][1]);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    };

    drawFrameRef.current = drawScene;

    const loop = () => {
      drawScene();
      animId = requestAnimationFrame(loop);
    };

    loop();

    // Window-level drag tracking so dragging continues smoothly even outside canvas bounds
    const onWindowPointerMove = (e: PointerEvent) => {
      const st = stateRef.current;
      if (!st.dragging) return;
      const dx = e.clientX - st.lastX;
      const dy = e.clientY - st.lastY;
      st.rotY += dx * 0.012;
      st.rotX += dy * 0.012;
      st.velY = dx * 0.006;
      st.velX = dy * 0.006;
      st.lastX = e.clientX;
      st.lastY = e.clientY;
      if (reduce) drawScene();
    };

    const onWindowPointerUp = () => {
      if (!stateRef.current.dragging) return;
      stateRef.current.dragging = false;
      setIsDragging(false);
    };

    window.addEventListener('pointermove', onWindowPointerMove);
    window.addEventListener('pointerup', onWindowPointerUp);
    window.addEventListener('pointercancel', onWindowPointerUp);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onWindowPointerMove);
      window.removeEventListener('pointerup', onWindowPointerUp);
      window.removeEventListener('pointercancel', onWindowPointerUp);
    };
  }, [resolvedTheme]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Window listeners still handle drag if pointer capture is unavailable
    }
    stateRef.current.dragging = true;
    stateRef.current.lastX = e.clientX;
    stateRef.current.lastY = e.clientY;
    setIsDragging(true);
    drawFrameRef.current?.();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (stateRef.current.dragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    stateRef.current.hoverX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    stateRef.current.hoverY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  };

  return (
    <div className="relative flex flex-col items-center justify-center w-full max-w-[430px] mx-auto select-none">
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => {
          stateRef.current.hoverX = 0;
          stateRef.current.hoverY = 0;
        }}
        onDragStart={(e) => e.preventDefault()}
        aria-label="Interactive 3D geometric knot sculpture — drag to orbit"
        data-cursor-label={isDragging ? 'Orbiting' : 'Drag 3D'}
        className={`w-full aspect-square max-h-[380px] sm:max-h-[410px] touch-none select-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      />
    </div>
  );
}
