import React, { useEffect, useState } from 'react';
import { getConfig, setConfig, getCaptures } from '@/shared/storage';
import type { RecordingConfig } from '@/shared/types';

export default function Popup() {
  const [config, setLocalConfig] = useState<RecordingConfig | null>(null);
  const [captureCount, setCaptureCount] = useState(0);

  useEffect(() => {
    getConfig().then(setLocalConfig);
    getCaptures().then((c) => setCaptureCount(c.length));
  }, []);

  const toggle = async () => {
    if (!config) return;
    const updated = { ...config, enabled: !config.enabled };
    await setConfig(updated);
    setLocalConfig(updated);
  };

  const capture = () => browser.runtime.sendMessage({ type: 'TRIGGER_CAPTURE' });

  if (!config) return null;

  return (
    <div className="w-72 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-base font-bold text-replay-500">DevSession Replay</h1>
        <span className={`text-xs px-2 py-0.5 rounded ${config.enabled ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>
          {config.enabled ? '● REC' : '○ OFF'}
        </span>
      </div>
      <p className="text-xs text-gray-400">{captureCount} captures saved</p>
      <div className="flex gap-2">
        <button onClick={toggle} className="flex-1 px-3 py-1.5 text-xs bg-gray-700 hover:bg-gray-600 rounded transition">
          {config.enabled ? 'Pause' : 'Resume'}
        </button>
        <button onClick={capture} className="flex-1 px-3 py-1.5 text-xs bg-replay-600 hover:bg-replay-500 rounded text-white transition">
          Capture Now
        </button>
      </div>
      <div className="border-t border-gray-700 pt-2 text-[10px] text-gray-500 space-y-1">
        <p><kbd className="bg-gray-700 px-1 rounded">Alt+Shift+D</kbd> Capture session</p>
        <p>Buffer: last {config.bufferSeconds}s</p>
      </div>
    </div>
  );
}
