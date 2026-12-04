const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_EMAIL_LENGTH = 254;
const MAX_NOTE_LENGTH = 1000;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;

export type ValidationResult =
  | { ok: true; isBot: false; email: string; note?: string }
  | { ok: true; isBot: true }
  | { ok: false; error: string };

export function validateContactPayload(body: unknown): ValidationResult {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'Invalid request body.' };
  }

  const record = body as Record<string, unknown>;
  if (typeof record.botcheck === 'string' && record.botcheck.trim().length > 0) {
    return { ok: true, isBot: true };
  }

  if (typeof record.email !== 'string') {
    return { ok: false, error: 'A valid email address is required.' };
  }

  const email = record.email.trim();
  if (!email || email.length > MAX_EMAIL_LENGTH || /[\r\n]/.test(email) || !EMAIL_RE.test(email)) {
    return { ok: false, error: 'Please provide a valid email address.' };
  }

  let note: string | undefined;
  if (record.note !== undefined && record.note !== null) {
    if (typeof record.note !== 'string') {
      return { ok: false, error: 'Message must be plain text.' };
    }
    const trimmedNote = record.note.trim();
    if (trimmedNote.length > MAX_NOTE_LENGTH) {
      return { ok: false, error: `Message must be ${MAX_NOTE_LENGTH} characters or fewer.` };
    }
    if (trimmedNote.length > 0) {
      note = trimmedNote;
    }
  }

  return { ok: true, isBot: false, email, note };
}

interface Bucket {
  count: number;
  resetAt: number;
}

const rateBuckets = new Map<string, Bucket>();

// Fixed-window rate limiter; shortcut: in-memory per instance, upgrade to Redis/Upstash for multi-region scale
export function checkRateLimit(
  key: string,
  now = Date.now(),
  windowMs = RATE_WINDOW_MS,
  maxRequests = RATE_MAX_REQUESTS
): { allowed: boolean; retryAfterSec: number } {
  if (rateBuckets.size > 500) {
    for (const [k, b] of rateBuckets) {
      if (now >= b.resetAt) rateBuckets.delete(k);
    }
  }

  const existing = rateBuckets.get(key);
  if (!existing || now >= existing.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}
