'use client';

import { memo, useEffect, useRef, type CSSProperties } from 'react';
import { Mail } from 'lucide-react';

import './ProfileCard.css';

type Palette = 'dark' | 'light';

interface ProfileCardProps {
  avatarUrl?: string;
  miniAvatarUrl?: string;
  name?: string;
  title?: string;
  handle?: string;
  handleHref?: string;
  status?: string;
  statusColor?: string;
  contactText?: string;
  showUserInfo?: boolean;
  onContactClick?: () => void;
  theme?: Palette;
  radius?: number;
  holo?: number;
  glare?: number;
  enableTilt?: boolean;
  tiltStrength?: number;
  parallax?: number;
  intro?: boolean;
  className?: string;
}

interface Engine {
  write: () => void;
}

const THEMES: Record<Palette, Record<string, string>> = {
  dark: {
    '--pc-frame': 'rgba(23, 25, 29, 0.86)',
    '--pc-frame-edge': 'rgba(117, 142, 255, 0.24)',
    '--pc-frame-highlight': 'rgba(245, 244, 240, 0.08)',
    '--pc-frame-shadow': '0 24px 48px -20px rgba(0, 0, 0, 0.85), 0 8px 20px -8px rgba(0, 0, 0, 0.55)',
    '--pc-tile': 'linear-gradient(180deg, #1b1e25 0%, #121417 100%)',
    '--pc-tile-edge': 'rgba(245, 244, 240, 0.12)',
    '--pc-tile-highlight': 'rgba(245, 244, 240, 0.14)',
    '--pc-tile-shadow': '0 6px 16px -6px rgba(0, 0, 0, 0.7)',
    '--pc-ink': '#f5f4f0',
    '--pc-muted': '#b0aea6',
    '--pc-hover': 'brightness(1.1)',
    '--pc-press': 'brightness(0.88)',
    '--pc-shade': 'rgba(0, 0, 0, 0.42)',
  },
  light: {
    '--pc-frame': 'rgba(255, 255, 255, 0.92)',
    '--pc-frame-edge': 'rgba(24, 25, 23, 0.14)',
    '--pc-frame-highlight': 'rgba(255, 255, 255, 0.98)',
    '--pc-frame-shadow': '0 22px 44px -22px rgba(17, 18, 16, 0.24), 0 6px 16px -10px rgba(17, 18, 16, 0.12)',
    '--pc-tile': 'linear-gradient(180deg, #f4f3ef 0%, #eae8e1 100%)',
    '--pc-tile-edge': 'rgba(24, 25, 23, 0.12)',
    '--pc-tile-highlight': 'rgba(255, 255, 255, 1)',
    '--pc-tile-shadow': '0 4px 12px -6px rgba(17, 18, 16, 0.2)',
    '--pc-ink': '#111210',
    '--pc-muted': '#4a4945',
    '--pc-hover': 'brightness(0.96)',
    '--pc-press': 'brightness(0.91)',
    '--pc-shade': 'rgba(17, 18, 16, 0.16)',
  },
};

const FOILS: Record<Palette, Record<string, string>> = {
  dark: {
    '--pc-blend': 'color-dodge',
    '--pc-holo-filter': 'hue-rotate(0deg)',
    '--pc-sheen': 'rgba(117, 142, 255, 0.22)',
  },
  light: {
    '--pc-blend': 'soft-light',
    '--pc-holo-filter': 'none',
    '--pc-sheen': 'rgba(29, 53, 212, 0.12)',
  },
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const ProfileCard = ({
  avatarUrl = '',
  miniAvatarUrl,
  name = 'Ujjwal Prajapati',
  title = 'Software Engineer',
  handle = 'darknight08zz',
  handleHref,
  status = 'Open to SDE & Internships',
  statusColor = '#1D35D4',
  contactText = 'Contact',
  showUserInfo = true,
  onContactClick,
  theme = 'dark',
  radius = 8,
  holo = 0.65,
  glare = 0.55,
  enableTilt = true,
  tiltStrength = 10,
  parallax = 7,
  intro = true,
  className = '',
}: ProfileCardProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const settings = { enableTilt, tiltStrength, parallax, intro };
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const size = { width: root.offsetWidth, height: root.offsetHeight };
    const x = { p: 0, v: 0, target: 0 };
    const y = { p: 0, v: 0, target: 0 };
    const light = { p: 0, target: 0 };
    let raf = 0;
    let last = 0;
    let slowUntil = 0;

    const write = () => {
      const { enableTilt: tiltOn, tiltStrength: strength, parallax: depth } = settingsRef.current;
      const angle = tiltOn && !reduced && !coarse ? strength : 0;
      const tilt = Math.min(1, Math.hypot(x.p, y.p));
      const style = root.style;
      style.setProperty('--pc-light-x', `${((x.p + 1) * 0.5 * size.width).toFixed(1)}px`);
      style.setProperty('--pc-light-y', `${((y.p + 1) * 0.5 * size.height).toFixed(1)}px`);
      style.setProperty('--pc-pointer-x', `${((x.p + 1) * 50).toFixed(2)}%`);
      style.setProperty('--pc-pointer-y', `${((y.p + 1) * 50).toFixed(2)}%`);
      style.setProperty('--pc-band-x', `${(50 + x.p * 15).toFixed(2)}%`);
      style.setProperty('--pc-band-y', `${(50 + y.p * 15).toFixed(2)}%`);
      style.setProperty('--pc-rotate-x', `${(y.p * angle).toFixed(3)}deg`);
      style.setProperty('--pc-rotate-y', `${(-x.p * angle).toFixed(3)}deg`);
      style.setProperty('--pc-shift-x', `${(x.p * (reduced || coarse ? 0 : depth)).toFixed(2)}px`);
      style.setProperty('--pc-shift-y', `${(y.p * (reduced || coarse ? 0 : depth)).toFixed(2)}px`);
      style.setProperty('--pc-tilt', (tilt * light.p).toFixed(4));
      style.setProperty('--pc-active', light.p.toFixed(4));
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      const slow = now < slowUntil;
      const stiffness = slow ? 28 : 135;
      const damping = slow ? 10 : 18;
      const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        for (const axis of [x, y]) {
          axis.v += (stiffness * (axis.target - axis.p) - damping * axis.v) * h;
          axis.p += axis.v * h;
        }
      }
      const tau = light.target > light.p ? 0.16 : slow ? 0.85 : 0.4;
      light.p += (light.target - light.p) * (1 - Math.exp(-dt / tau));
      write();
      const moving =
        Math.abs(x.target - x.p) > 0.0005 ||
        Math.abs(y.target - y.p) > 0.0005 ||
        Math.abs(x.v) > 0.0005 ||
        Math.abs(y.v) > 0.0005 ||
        Math.abs(light.target - light.p) > 0.002;
      if (moving) {
        raf = requestAnimationFrame(frame);
      } else {
        x.p = x.target;
        y.p = y.target;
        light.p = light.target;
        write();
        raf = 0;
      }
    };

    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const aimAt = (event: PointerEvent) => {
      if (reduced || coarse || event.pointerType !== 'mouse') return;
      const rect = root.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      x.target = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      y.target = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
      light.target = 1;
      slowUntil = 0;
      wake();
    };

    const release = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      x.target = 0;
      y.target = 0;
      light.target = 0;
      slowUntil = 0;
      wake();
    };

    root.addEventListener('pointerenter', aimAt);
    root.addEventListener('pointermove', aimAt);
    root.addEventListener('pointerleave', release);

    const observer = new ResizeObserver(() => {
      size.width = root.offsetWidth;
      size.height = root.offsetHeight;
      write();
    });
    observer.observe(root);

    engineRef.current = { write };

    if (settingsRef.current.intro && !reduced && !coarse) {
      x.p = 0.55;
      y.p = -0.45;
      light.p = 0.85;
      slowUntil = performance.now() + 1100;
      write();
      wake();
    } else {
      write();
    }

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      root.removeEventListener('pointerenter', aimAt);
      root.removeEventListener('pointermove', aimAt);
      root.removeEventListener('pointerleave', release);
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.write();
  }, [enableTilt, tiltStrength, parallax]);

  const palette: Palette = theme === 'light' ? 'light' : 'dark';

  return (
    <div
      ref={rootRef}
      data-cursor-label="Profile"
      className={`profile-card ${className}`.trim()}
      style={
        {
          ...THEMES[palette],
          ...FOILS[palette],
          '--pc-radius': `${Math.max(0, radius)}px`,
          '--pc-holo': clamp(holo, 0, 1),
          '--pc-glare': clamp(glare, 0, 1),
          '--pc-parallax': `${Math.max(0, parallax)}px`,
          '--pc-status': statusColor,
        } as CSSProperties
      }
    >
      <div className="profile-card__body">
        <div className="profile-card__tile">
          <span className="profile-card__sheen" />
          <span className="profile-card__holo" />
          {avatarUrl && (
            <img
              className="profile-card__photo"
              src={avatarUrl}
              alt={`${name} portrait`}
              decoding="async"
              draggable={false}
            />
          )}
          {(name || title) && (
            <>
              <span className="profile-card__scrim" />
              <div className="profile-card__info">
                {name && <p className="profile-card__name">{name}</p>}
                {title && <p className="profile-card__title">{title}</p>}
              </div>
            </>
          )}
          <span className="profile-card__tile-rim" />
        </div>

        {showUserInfo && (
          <div className="profile-card__footer">
            {miniAvatarUrl && (
              <span className="profile-card__avatar">
                <img src={miniAvatarUrl} alt="" decoding="async" draggable={false} />
              </span>
            )}
            <div className="profile-card__meta">
              {handle &&
                (handleHref ? (
                  <a
                    href={handleHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor-label="GitHub"
                    aria-label={`@${handle} on GitHub`}
                    className="profile-card__handle"
                  >
                    @{handle}
                  </a>
                ) : (
                  <span className="profile-card__handle">@{handle}</span>
                ))}
              {status && <span className="profile-card__status">{status}</span>}
            </div>
            {contactText && (
              <button
                type="button"
                className="profile-card__contact"
                onClick={onContactClick}
                aria-label={name ? `${contactText} ${name}` : contactText}
              >
                <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{contactText}</span>
              </button>
            )}
          </div>
        )}

        <span className="profile-card__glare" />
        <span className="profile-card__shade" />
        <span className="profile-card__rim" />
      </div>
    </div>
  );
};

export default memo(ProfileCard);
