import { describe, it, expect } from 'vitest';
import { sanitizeHeaders, sanitizeBody } from '../shared/sanitizer';

describe('sanitizeHeaders', () => {
  it('redacts authorization header', () => {
    const result = sanitizeHeaders({ Authorization: 'Bearer secret123', 'Content-Type': 'application/json' });
    expect(result.Authorization).toBe('[REDACTED]');
    expect(result['Content-Type']).toBe('application/json');
  });

  it('redacts cookie headers', () => {
    const result = sanitizeHeaders({ Cookie: 'session=abc', Accept: '*/*' });
    expect(result.Cookie).toBe('[REDACTED]');
  });
});

describe('sanitizeBody', () => {
  it('redacts password fields in JSON', () => {
    const body = JSON.stringify({ username: 'user', password: 'secret' });
    const result = sanitizeBody(body);
    expect(result).toContain('[REDACTED]');
    expect(result).toContain('user');
  });

  it('returns undefined for undefined', () => {
    expect(sanitizeBody(undefined)).toBeUndefined();
  });
});
