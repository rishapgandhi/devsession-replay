import { v4 as uuid } from 'uuid';
import { addCapture, getConfig } from '@/shared/storage';
import type { CaptureArtifact, ConsoleEntry, NetworkEntry, ErrorEntry } from '@/shared/types';
import { CircularBuffer } from '@/shared/circular-buffer';
import { sanitizeHeaders, sanitizeBody } from '@/shared/sanitizer';

const consoleBuffer = new CircularBuffer<ConsoleEntry>(500);
const networkBuffer = new CircularBuffer<NetworkEntry>(200);
const errorBuffer = new CircularBuffer<ErrorEntry>(100);

export default defineBackground(() => {
  // Listen for messages from content/injected scripts
  browser.runtime.onMessage.addListener(async (msg, sender) => {
    if (msg.type === 'CONSOLE_ENTRY') {
      consoleBuffer.push(msg.entry as ConsoleEntry);
    } else if (msg.type === 'NETWORK_ENTRY') {
      const entry = msg.entry as NetworkEntry;
      entry.requestHeaders = sanitizeHeaders(entry.requestHeaders);
      entry.responseHeaders = sanitizeHeaders(entry.responseHeaders);
      entry.requestBody = sanitizeBody(entry.requestBody);
      networkBuffer.push(entry);
    } else if (msg.type === 'ERROR_ENTRY') {
      errorBuffer.push(msg.entry as ErrorEntry);
      const config = await getConfig();
      if (config.autoCapture) {
        await captureSession(sender.tab, 'auto-error');
      }
    } else if (msg.type === 'TRIGGER_CAPTURE') {
      const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
      await captureSession(tab, 'manual');
    }
  });

  // Keyboard shortcut
  browser.commands.onCommand.addListener(async (command) => {
    if (command === 'capture-session') {
      const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
      await captureSession(tab, 'manual');
    }
  });

  async function captureSession(tab: browser.Tabs.Tab | undefined, trigger: 'manual' | 'auto-error') {
    const config = await getConfig();
    const artifact: CaptureArtifact = {
      id: uuid(),
      capturedAt: Date.now(),
      pageUrl: tab?.url || '',
      pageTitle: tab?.title || '',
      userAgent: navigator.userAgent,
      viewport: { width: tab?.width || 0, height: tab?.height || 0 },
      bufferDuration: config.bufferSeconds,
      console: consoleBuffer.drain(),
      network: networkBuffer.drain(),
      errors: errorBuffer.drain(),
      metadata: { triggerType: trigger, version: '1.0.0' },
    };
    await addCapture(artifact);
    // Clear buffers after capture
    consoleBuffer.clear();
    networkBuffer.clear();
    errorBuffer.clear();
  }
});
