export type AtmosphereMode = 'auto' | 'snow' | 'rain' | 'motes' | 'off';
export type SeasonKey = 'winter' | 'summer' | 'monsoon' | 'autumn';
export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night';
export type AtmosphereEffect = 'snow' | 'rain' | 'motes' | 'off';

export const ATMOSPHERE_STORAGE_KEY = 'portfolio-atmosphere-mode';
export const ATMOSPHERE_EVENT = 'portfolio:atmosphere';

const MODE_ORDER: AtmosphereMode[] = ['auto', 'snow', 'rain', 'motes', 'off'];

export function getSeasonFromDate(date: Date = new Date()): SeasonKey {
  const month = date.getMonth(); // 0 = Jan, 11 = Dec
  if (month === 11 || month <= 1) return 'winter';
  if (month >= 2 && month <= 4) return 'summer';
  if (month >= 5 && month <= 8) return 'monsoon';
  return 'autumn';
}

export function getTimeOfDay(date: Date = new Date()): TimeOfDay {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

export function getEffectForSeason(season: SeasonKey): Exclude<AtmosphereEffect, 'off'> {
  if (season === 'winter') return 'snow';
  if (season === 'monsoon') return 'rain';
  return 'motes';
}

export function resolveAtmosphere(mode: AtmosphereMode, date: Date = new Date()): {
  season: SeasonKey;
  timeOfDay: TimeOfDay;
  effect: AtmosphereEffect;
} {
  const season = getSeasonFromDate(date);
  const timeOfDay = getTimeOfDay(date);
  const effect: AtmosphereEffect = mode === 'auto' ? getEffectForSeason(season) : mode;
  return { season, timeOfDay, effect };
}

export function isValidAtmosphereMode(value: string | null): value is AtmosphereMode {
  return value !== null && (MODE_ORDER as string[]).includes(value);
}

export function cycleAtmosphereMode(current: AtmosphereMode): AtmosphereMode {
  const idx = MODE_ORDER.indexOf(current);
  return MODE_ORDER[(idx + 1) % MODE_ORDER.length];
}

export function getStoredAtmosphereMode(): AtmosphereMode {
  if (typeof window === 'undefined') return 'auto';
  try {
    const saved = window.localStorage.getItem(ATMOSPHERE_STORAGE_KEY);
    return isValidAtmosphereMode(saved) ? saved : 'auto';
  } catch {
    return 'auto';
  }
}

export function setStoredAtmosphereMode(mode: AtmosphereMode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ATMOSPHERE_STORAGE_KEY, mode);
  } catch {
    // Ignore storage failures in restricted contexts
  }
  window.dispatchEvent(new CustomEvent(ATMOSPHERE_EVENT, { detail: mode }));
}
