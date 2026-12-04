'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { prefersReducedMotion } from '@/lib/lenis';
import { parseCssRgb } from '@/lib/utils';

export interface OrbitSkill {
  name: string;
  domain: string;
  href?: string;
}

interface SkillOrbit3DProps {
  skills: OrbitSkill[];
  activeDomain: string | null;
  activeSkill: string | null;
  onSelectSkill?: (skill: OrbitSkill | null) => void;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface ProjectedSkill {
  skill: OrbitSkill;
  sx: number;
  sy: number;
  z: number;
  scale: number;
  alpha: number;
  w: number;
  h: number;
}

export function SkillOrbit3D({
  skills,
  activeDomain,
  activeSkill,
  onSelectSkill,
}: SkillOrbit3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef<(() => void) | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [hoveredSkill, setHoveredSkill] = useState<OrbitSkill | null>(null);

  const activeDomainRef = useRef(activeDomain);
  activeDomainRef.current = activeDomain;
  const activeSkillRef = useRef(activeSkill);
  activeSkillRef.current = activeSkill;
  const hoveredRef = useRef<string | null>(null);
  const projectedRef = useRef<ProjectedSkill[]>([]);

  // Distribute skills evenly across a 3D unit sphere using a Fibonacci lattice
  const points = useMemo<Vec3[]>(() => {
    const n = Math.max(skills.length, 1);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    return skills.map((_, i) => {
      const y = 1 - (i / Math.max(n - 1, 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      return {
        x: Math.cos(theta) * r,
        y,
        z: Math.sin(theta) * r,
      };
    });
  }, [skills]);

  const stateRef = useRef({
    rotX: 0.28,
    rotY: -0.4,
    velX: 0,
    velY: 0.0036,
    dragging: false,
    moved: false,
    lastX: 0,
    lastY: 0,
    hoverX: 0,
    hoverY: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduce = prefersReducedMotion();
    let visible = true;
    let animId = 0;

    const readPalette = () => {
      const root = document.documentElement;
      const styles = getComputedStyle(root);
      const isDark = root.classList.contains('dark');
      return {
        isDark,
        ink: parseCssRgb(styles.getPropertyValue('--text-highlight'), isDark ? [245, 244, 240] : [17, 18, 16]),
        muted: parseCssRgb(styles.getPropertyValue('--text-muted'), isDark ? [150, 147, 139] : [85, 83, 77]),
        accent: parseCssRgb(styles.getPropertyValue('--accent-primary'), isDark ? [52, 80, 232] : [29, 53, 212]),
        accentText: parseCssRgb(styles.getPropertyValue('--accent-text'), isDark ? [117, 142, 255] : [29, 53, 212]),
        cardBg: parseCssRgb(styles.getPropertyValue('--bg-card'), isDark ? [23, 25, 29] : [255, 255, 255]),
      };
    };

    let palette = readPalette();

    const drawScene = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(rect.width, 260);
      const h = Math.max(rect.height, 260);

      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const st = stateRef.current;
      const hoverPaused = hoveredRef.current !== null;
      if (!st.dragging && !reduce) {
        const targetSpin = hoverPaused ? 0 : 0.0036;
        st.rotY += st.velY + (hoverPaused ? 0 : st.hoverX * 0.004);
        st.rotX += st.velX + (hoverPaused ? 0 : st.hoverY * 0.0022);
        st.velX *= 0.93;
        st.velY = st.velY * 0.95 + targetSpin * 0.05;
      }

      const cx = w * 0.5;
      const cy = h * 0.5;
      const radius = Math.min(w, h) * 0.39;
      const camDist = 3.8;

      const cosX = Math.cos(st.rotX);
      const sinX = Math.sin(st.rotX);
      const cosY = Math.cos(st.rotY);
      const sinY = Math.sin(st.rotY);

      // Subtle architectural wireframe meridian & equator rings
      const [ar, ag, ab] = palette.accentText;
      const [mr, mg, mb] = palette.muted;
      ctx.lineWidth = 1;

      const drawSphereRing = (axis: 'eq' | 'mer', tilt: number) => {
        ctx.beginPath();
        const SEG = 56;
        for (let i = 0; i <= SEG; i++) {
          const a = (i / SEG) * Math.PI * 2;
          let vx = 0;
          let vy = 0;
          let vz = 0;
          if (axis === 'eq') {
            vx = Math.cos(a);
            vy = Math.sin(a) * Math.sin(tilt);
            vz = Math.sin(a) * Math.cos(tilt);
          } else {
            vx = Math.cos(a) * Math.cos(tilt);
            vy = Math.sin(a);
            vz = Math.cos(a) * Math.sin(tilt);
          }
          const x1 = vx * cosY + vz * sinY;
          const z1 = -vx * sinY + vz * cosY;
          const y2 = vy * cosX - z1 * sinX;
          const z2 = vy * sinX + z1 * cosX;
          const persp = camDist / (camDist - z2);
          const sx = cx + x1 * radius * persp;
          const sy = cy + y2 * radius * persp;
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.strokeStyle = `rgba(${mr}, ${mg}, ${mb}, ${palette.isDark ? 0.14 : 0.13})`;
        ctx.stroke();
      };

      drawSphereRing('eq', 0.25);
      drawSphereRing('mer', 0.35);
      drawSphereRing('mer', 1.92);

      // Project skill nodes
      const projected: ProjectedSkill[] = skills.map((skill, idx) => {
        const p = points[idx];
        const x1 = p.x * cosY + p.z * sinY;
        const z1 = -p.x * sinY + p.z * cosY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;
        const persp = camDist / (camDist - z2);
        const depthNorm = (z2 + 1) * 0.5; // 0 (back) -> 1 (front)
        const scale = 0.74 + depthNorm * 0.38;
        const alpha = 0.28 + depthNorm * 0.72;
        const fontSize = Math.round(11.5 * scale);
        ctx.font = `500 ${fontSize}px "IBM Plex Mono", monospace`;
        const textW = ctx.measureText(skill.name).width;
        const padX = Math.round(11 * scale);
        const pillH = Math.round(25 * scale);
        return {
          skill,
          sx: cx + x1 * radius * persp,
          sy: cy + y2 * radius * persp,
          z: z2,
          scale,
          alpha,
          w: textW + padX * 2,
          h: pillH,
        };
      });

      projected.sort((a, b) => a.z - b.z);
      projectedRef.current = projected;

      const domain = activeDomainRef.current;
      const selected = activeSkillRef.current;
      const hovered = hoveredRef.current;

      const [cr, cg, cb] = palette.cardBg;
      const [ir, ig, ib] = palette.ink;
      const [fr, fg, fb] = palette.accent;

      for (const node of projected) {
        const isHovered = hovered === node.skill.name;
        const isSelected = selected === node.skill.name;
        const inDomain = domain !== null && node.skill.domain === domain;
        const dimmedByDomain = domain !== null && !inDomain && !isHovered && !isSelected;

        const effectiveAlpha = dimmedByDomain
          ? node.alpha * 0.32
          : inDomain || isHovered || isSelected
            ? Math.max(0.92, node.alpha)
            : node.alpha;

        const x0 = node.sx - node.w / 2;
        const y0 = node.sy - node.h / 2;
        const r = 4;

        ctx.beginPath();
        ctx.roundRect(x0, y0, node.w, node.h, r);

        if (isHovered || isSelected) {
          ctx.fillStyle = `rgba(${fr}, ${fg}, ${fb}, 0.96)`;
          ctx.fill();
          ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, 1)`;
          ctx.lineWidth = 1.25;
          ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${(0.88 * effectiveAlpha).toFixed(3)})`;
          ctx.fill();
          ctx.strokeStyle = inDomain
            ? `rgba(${ar}, ${ag}, ${ab}, ${(0.78 * effectiveAlpha).toFixed(3)})`
            : `rgba(${ir}, ${ig}, ${ib}, ${(0.18 * effectiveAlpha).toFixed(3)})`;
          ctx.lineWidth = inDomain ? 1.25 : 1;
          ctx.stroke();
        }

        const fontSize = Math.round(11.5 * node.scale);
        ctx.font = `${isHovered || isSelected || inDomain ? '600' : '500'} ${fontSize}px "IBM Plex Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        if (isHovered || isSelected) {
          ctx.fillStyle = '#FFFFFF';
        } else if (inDomain) {
          ctx.fillStyle = `rgba(${ar}, ${ag}, ${ab}, ${effectiveAlpha.toFixed(3)})`;
        } else {
          ctx.fillStyle = `rgba(${ir}, ${ig}, ${ib}, ${effectiveAlpha.toFixed(3)})`;
        }
        ctx.fillText(node.skill.name, node.sx, node.sy + 0.5);
      }
    };

    drawRef.current = drawScene;

    const loop = () => {
      animId = 0;
      if (!visible || document.hidden) return;
      drawScene();
      if (!reduce) {
        animId = requestAnimationFrame(loop);
      }
    };

    const startLoop = () => {
      if (reduce) {
        drawScene();
        return;
      }
      if (!animId && visible && !document.hidden) {
        animId = requestAnimationFrame(loop);
      }
    };

    const observer = new MutationObserver(() => {
      palette = readPalette();
      drawScene();
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) startLoop();
        else if (animId) {
          cancelAnimationFrame(animId);
          animId = 0;
        }
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);

    const onVisibility = () => {
      if (document.hidden && animId) {
        cancelAnimationFrame(animId);
        animId = 0;
      } else if (!document.hidden && visible) {
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    startLoop();

    const onWindowMove = (e: PointerEvent) => {
      const st = stateRef.current;
      if (!st.dragging) return;
      const dx = e.clientX - st.lastX;
      const dy = e.clientY - st.lastY;
      if (Math.hypot(dx, dy) > 2) st.moved = true;
      st.rotY += dx * 0.01;
      st.rotX += dy * 0.01;
      st.velY = dx * 0.0045;
      st.velX = dy * 0.0045;
      st.lastX = e.clientX;
      st.lastY = e.clientY;
      if (reduce) drawScene();
    };

    const onWindowUp = () => {
      if (!stateRef.current.dragging) return;
      stateRef.current.dragging = false;
      setIsDragging(false);
    };

    window.addEventListener('pointermove', onWindowMove);
    window.addEventListener('pointerup', onWindowUp);
    window.addEventListener('pointercancel', onWindowUp);

    return () => {
      if (animId) cancelAnimationFrame(animId);
      observer.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onWindowMove);
      window.removeEventListener('pointerup', onWindowUp);
      window.removeEventListener('pointercancel', onWindowUp);
    };
  }, [points, skills]);

  // Redraw immediately when hovered domain/skill prop changes
  useEffect(() => {
    drawRef.current?.();
  }, [activeDomain, activeSkill]);

  const hitTest = (clientX: number, clientY: number): OrbitSkill | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    // Check front-most nodes first
    const list = projectedRef.current;
    for (let i = list.length - 1; i >= 0; i--) {
      const node = list[i];
      if (
        x >= node.sx - node.w / 2 &&
        x <= node.sx + node.w / 2 &&
        y >= node.sy - node.h / 2 &&
        y <= node.sy + node.h / 2
      ) {
        return node.skill;
      }
    }
    return null;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    stateRef.current.dragging = true;
    stateRef.current.moved = false;
    stateRef.current.lastX = e.clientX;
    stateRef.current.lastY = e.clientY;
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (stateRef.current.dragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    stateRef.current.hoverX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    stateRef.current.hoverY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

    const hit = hitTest(e.clientX, e.clientY);
    const hitName = hit?.name ?? null;
    if (hitName !== hoveredRef.current) {
      hoveredRef.current = hitName;
      setHoveredSkill(hit);
      drawRef.current?.();
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (stateRef.current.moved) return;
    const hit = hitTest(e.clientX, e.clientY);
    onSelectSkill?.(hit);
  };

  const inspected = hoveredSkill || skills.find((s) => s.name === activeSkill) || null;

  return (
    <div className="flex flex-col h-full rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden">
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/70">
        <span className="font-mono text-xs uppercase tracking-[0.1em] text-[var(--text-highlight)] font-semibold">
          3D Skill Sphere
        </span>
      </div>

      <div className="relative flex-1 min-h-[300px] sm:min-h-[340px] flex items-center justify-center p-2">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onClick={handleClick}
          onPointerLeave={() => {
            stateRef.current.hoverX = 0;
            stateRef.current.hoverY = 0;
            hoveredRef.current = null;
            setHoveredSkill(null);
            drawRef.current?.();
          }}
          aria-label="Interactive 3D engineering skills sphere — drag to orbit or click a skill node"
          data-cursor-label={isDragging ? 'Orbiting' : hoveredSkill ? hoveredSkill.name : 'Drag 3D'}
          className={`w-full h-full min-h-[290px] touch-none select-none ${
            isDragging ? 'cursor-grabbing' : hoveredSkill ? 'cursor-pointer' : 'cursor-grab'
          }`}
        />
      </div>

      <div className="flex items-center justify-between gap-3 px-4 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50 min-h-[52px]">
        {inspected ? (
          <>
            <div className="min-w-0">
              <span className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--accent-text)] font-semibold block truncate">
                {inspected.domain}
              </span>
              <span className="font-display font-bold text-sm text-[var(--text-highlight)] truncate block">
                {inspected.name}
              </span>
            </div>
            {inspected.href && (
              <a
                href={inspected.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-[4px] bg-[var(--accent-primary)] hover:bg-[var(--accent-secondary)] text-[var(--accent-contrast-text)] font-mono text-xs uppercase tracking-[0.08em] font-semibold shrink-0 transition-colors"
              >
                <span>Docs</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
          </>
        ) : (
          <p className="font-mono text-xs text-[var(--text-muted)]">
            Hover a domain card or tap a 3D node to inspect.
          </p>
        )}
      </div>
    </div>
  );
}
