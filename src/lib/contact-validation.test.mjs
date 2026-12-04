import test from 'node:test';
import assert from 'node:assert/strict';
import { validateContactPayload, checkRateLimit } from './contact-validation.ts';

test('validateContactPayload accepts valid email + note', () => {
  const res = validateContactPayload({ email: '  User@Example.com ', note: ' Hello! ' });
  assert.deepEqual(res, { ok: true, isBot: false, email: 'User@Example.com', note: 'Hello!' });
});

test('validateContactPayload rejects invalid email and oversized note', () => {
  assert.equal(validateContactPayload({ email: 'not-an-email' }).ok, false);
  assert.equal(
    validateContactPayload({ email: 'a@b.co', note: 'x'.repeat(2500) }).ok,
    false
  );
});

test('validateContactPayload treats filled botcheck honeypot as bot', () => {
  assert.deepEqual(
    validateContactPayload({ email: 'spam@example.com', botcheck: '1' }),
    { ok: true, isBot: true }
  );
});

test('checkRateLimit enforces maxRequests within window and resets after', () => {
  const key = 'test-rate-limit-ip';
  const t0 = 1_000_000;
  for (let i = 0; i < 5; i++) {
    assert.equal(checkRateLimit(key, t0 + i * 100, 60_000, 5).allowed, true);
  }
  const blocked = checkRateLimit(key, t0 + 1000, 60_000, 5);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSec >= 1);
  assert.equal(checkRateLimit(key, t0 + 61_000, 60_000, 5).allowed, true);
});
