import { describe, it, expect } from 'vitest';
import { exportJson, exportAiPrompt, exportHtml } from '../shared/export';
import type { CaptureArtifact } from '../shared/types';

const mockArtifact: CaptureArtifact = {
  id: 'test-1', capturedAt: 1700000000000, pageUrl: 'http://localhost:3000',
  pageTitle: 'Test App', userAgent: 'Chrome/120', viewport: { width: 1920, height: 1080 },
  bufferDuration: 60,
  console: [{ id: 'c1', level: 'error', args: ['Something failed'], timestamp: 1700000000000 }],
  network: [{ id: 'n1', method: 'GET', url: '/api/data', requestHeaders: {}, responseStatus: 500, responseHeaders: {}, startTime: 0, duration: 120 }],
  errors: [{ id: 'e1', message: 'TypeError: x is undefined', stack: 'at foo (app.js:10)', filename: 'app.js', lineno: 10, colno: 5, timestamp: 0, type: 'uncaught' }],
  metadata: { triggerType: 'manual', version: '1.0.0' },
};

describe('export', () => {
  it('exportJson produces valid JSON', () => {
    const result = exportJson(mockArtifact);
    expect(JSON.parse(result).id).toBe('test-1');
  });

  it('exportAiPrompt includes errors and failed requests', () => {
    const result = exportAiPrompt(mockArtifact);
    expect(result).toContain('TypeError: x is undefined');
    expect(result).toContain('GET /api/data');
  });

  it('exportHtml produces HTML document', () => {
    const result = exportHtml(mockArtifact);
    expect(result).toContain('<!DOCTYPE html>');
    expect(result).toContain('Something failed');
  });
});
