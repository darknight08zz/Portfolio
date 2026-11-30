import assert from 'node:assert/strict';
import test from 'node:test';
import { checkRateLimit, validateContactPayload } from '../src/lib/contact-validation.ts';

test('validateContactPayload accepts valid trimmed email', () => {
  const res = validateContactPayload({ email: '  recruiter@example.com  ', botcheck: '' });
  assert.deepEqual(res, { ok: true, isBot: false, email: 'recruiter@example.com' });
});

test('validateContactPayload flags honeypot silently', () => {
  const res = validateContactPayload({ email: 'bot@example.com', botcheck: 'spam-url' });
  assert.deepEqual(res, { ok: true, isBot: true });
});

test('validateContactPayload rejects invalid, oversized, and header-injected emails', () => {
  assert.equal(validateContactPayload(null).ok, false);
  assert.equal(validateContactPayload([]).ok, false);
  assert.equal(validateContactPayload({ email: 'not-an-email' }).ok, false);
  assert.equal(validateContactPayload({ email: 'a\r\nBcc:evil@x.com@example.com' }).ok, false);
  assert.equal(validateContactPayload({ email: `${'a'.repeat(250)}@b.com` }).ok, false);
});

test('checkRateLimit enforces max requests per window and resets cleanly', () => {
  const ip = `test-ip-${Date.now()}`;
  const t0 = 1_000_000;
  for (let i = 0; i < 5; i++) {
    assert.equal(checkRateLimit(ip, t0 + i * 100, 60_000, 5).allowed, true);
  }
  const blocked = checkRateLimit(ip, t0 + 1000, 60_000, 5);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSec > 0);

  const afterWindow = checkRateLimit(ip, t0 + 60_001, 60_000, 5);
  assert.equal(afterWindow.allowed, true);
});
