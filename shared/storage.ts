import { storage } from 'wxt/utils/storage';
import type { CaptureArtifact, RecordingConfig } from './types';

const configKey = storage.defineItem<RecordingConfig>('local:config', {
  fallback: { enabled: true, bufferSeconds: 60, autoCapture: true, allowedUrls: ['localhost', '127.0.0.1'] },
});

const capturesKey = storage.defineItem<CaptureArtifact[]>('local:captures', { fallback: [] });

export async function getConfig(): Promise<RecordingConfig> {
  return await configKey.getValue();
}

export async function setConfig(config: RecordingConfig): Promise<void> {
  await configKey.setValue(config);
}

export async function getCaptures(): Promise<CaptureArtifact[]> {
  return await capturesKey.getValue();
}

export async function addCapture(artifact: CaptureArtifact): Promise<void> {
  const current = await getCaptures();
  // Keep max 50 captures (FIFO)
  const updated = [...current, artifact].slice(-50);
  await capturesKey.setValue(updated);
}

export { configKey, capturesKey };
