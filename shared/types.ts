export interface ConsoleEntry {
  id: string;
  level: 'log' | 'warn' | 'error' | 'info' | 'debug';
  args: string[];
  timestamp: number;
  stack?: string;
}

export interface NetworkEntry {
  id: string;
  method: string;
  url: string;
  requestHeaders: Record<string, string>;
  requestBody?: string;
  responseStatus: number;
  responseHeaders: Record<string, string>;
  responseBody?: string;
  startTime: number;
  duration: number;
  error?: string;
}

export interface ErrorEntry {
  id: string;
  message: string;
  stack: string;
  filename: string;
  lineno: number;
  colno: number;
  timestamp: number;
  type: 'uncaught' | 'unhandledrejection';
}

export interface CaptureArtifact {
  id: string;
  capturedAt: number;
  pageUrl: string;
  pageTitle: string;
  userAgent: string;
  viewport: { width: number; height: number };
  bufferDuration: number;
  console: ConsoleEntry[];
  network: NetworkEntry[];
  errors: ErrorEntry[];
  metadata: { triggerType: 'manual' | 'auto-error'; version: string };
}

export interface RecordingConfig {
  enabled: boolean;
  bufferSeconds: 30 | 60 | 120;
  autoCapture: boolean;
  allowedUrls: string[];
}
