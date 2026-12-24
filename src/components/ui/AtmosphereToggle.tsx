'use client';

import React, { useEffect, useState } from 'react';
import { CloudRain, EyeOff, Snowflake, Sparkles } from 'lucide-react';
import {
  ATMOSPHERE_EVENT,
  cycleAtmosphereMode,
  getStoredAtmosphereMode,
  resolveAtmosphere,
  setStoredAtmosphereMode,
  type AtmosphereEffect,
  type AtmosphereMode,
} from '@/lib/atmosphere';

function useLiveAtmosphereClock() {
  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const [mode, setMode] = useState<AtmosphereMode>('auto');
  const [resolvedEffect, setResolvedEffect] = useState<AtmosphereEffect>('snow');

  useEffect(() => {
    setMounted(true);
    const sync = (nextMode?: AtmosphereMode) => {
      const current = new Date();
      const activeMode = nextMode ?? getStoredAtmosphereMode();
      const resolved = resolveAtmosphere(activeMode, current);
      setNow(current);
      setMode(activeMode);
      setResolvedEffect(resolved.effect);
    };
    sync();

    const timer = window.setInterval(() => {
      sync();
    }, 1000);

    const onChange = (e: Event) => {
      const custom = e as CustomEvent<AtmosphereMode>;
      sync(custom.detail);
    };
    window.addEventListener(ATMOSPHERE_EVENT, onChange);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener(ATMOSPHERE_EVENT, onChange);
    };
  }, []);

  const cycle = () => {
    const next = cycleAtmosphereMode(mode);
    setStoredAtmosphereMode(next);
  };

  return { mounted, now, mode, resolvedEffect, cycle };
}

function getEffectIcon(effect: AtmosphereEffect) {
  if (effect === 'snow') return Snowflake;
  if (effect === 'rain') return CloudRain;
  if (effect === 'motes') return Sparkles;
  return EyeOff;
}

export function AtmosphereToggle() {
  const { mounted, now, mode, resolvedEffect, cycle } = useLiveAtmosphereClock();

  if (!mounted || !now) {
    return (
      <button
        type="button"
        aria-label="Live date and time"
        className="h-10 sm:h-11 px-2.5 sm:px-3 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-card)] inline-flex items-center gap-1.5 font-mono text-[10px] sm:text-[11px] text-[var(--text-secondary)]"
      >
        <span className="sr-only">Live date and time</span>
      </button>
    );
  }

  const Icon = getEffectIcon(resolvedEffect);
  const shortDate = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const shortTime = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  const fullTime = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  return (
    <button
      type="button"
      onClick={cycle}
      title={`${shortDate} · ${fullTime} (Click to switch 3D effect: ${mode})`}
      aria-label={`${shortDate}, ${fullTime}. Click to cycle 3D background effect`}
      className="h-10 sm:h-11 px-2.5 sm:px-3 rounded-[6px] border border-[var(--border-subtle)] hover:border-[var(--border-hover)] bg-[var(--bg-card)] hover:bg-[var(--bg-elevated)] text-[var(--text-highlight)] transition-colors inline-flex items-center gap-1.5 sm:gap-2 font-mono text-[10px] sm:text-[11px] tracking-[0.04em] tabular-nums whitespace-nowrap shrink-0 cursor-pointer"
    >
      <Icon className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" aria-hidden="true" />
      <span>{shortDate}</span>
      <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
      <span className="sm:hidden">{shortTime}</span>
      <span className="hidden sm:inline">{fullTime}</span>
    </button>
  );
}

export default AtmosphereToggle;
