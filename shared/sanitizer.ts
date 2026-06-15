const REDACT_HEADERS = ['authorization', 'cookie', 'set-cookie', 'x-api-key'];
const REDACT_PATTERNS = /password|token|secret|api_key|apikey|access_token|refresh_token/i;

export function sanitizeHeaders(headers: Record<string, string>): Record<string, string> {
  const cleaned: Record<string, string> = {};
  for (const [key, value] of Object.entries(headers)) {
    cleaned[key] = REDACT_HEADERS.includes(key.toLowerCase()) ? '[REDACTED]' : value;
  }
  return cleaned;
}

export function sanitizeBody(body: string | undefined): string | undefined {
  if (!body) return body;
  try {
    const parsed = JSON.parse(body);
    return JSON.stringify(redactObject(parsed));
  } catch {
    return body.replace(REDACT_PATTERNS, '[REDACTED]');
  }
}

function redactObject(obj: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (REDACT_PATTERNS.test(key)) {
      result[key] = '[REDACTED]';
    } else if (typeof value === 'object' && value !== null) {
      result[key] = redactObject(value as Record<string, unknown>);
    } else {
      result[key] = value;
    }
  }
  return result;
}
