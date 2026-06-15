import React, { useEffect, useState } from 'react';
import { getCaptures, capturesKey } from '@/shared/storage';
import { exportJson, exportAiPrompt, exportHtml } from '@/shared/export';
import type { CaptureArtifact } from '@/shared/types';

type Tab = 'console' | 'network' | 'errors';

export default function ReplayViewer() {
  const [captures, setCaptures] = useState<CaptureArtifact[]>([]);
  const [selected, setSelected] = useState<CaptureArtifact | null>(null);
  const [tab, setTab] = useState<Tab>('console');

  useEffect(() => {
    getCaptures().then((c) => { setCaptures(c); setSelected(c[c.length - 1] || null); });
    const unwatch = capturesKey.watch((v) => { if (v) { setCaptures(v); setSelected(v[v.length - 1] || null); } });
    return () => unwatch();
  }, []);

  const copy = (fn: (a: CaptureArtifact) => string) => {
    if (selected) navigator.clipboard.writeText(fn(selected));
  };

  if (!selected) return <div className="p-4 text-center text-gray-500">No captures yet. Press <kbd className="bg-gray-700 px-1 rounded">Alt+Shift+D</kbd> to capture.</div>;

  return (
    <div className="flex flex-col h-screen p-3 gap-2">
      <header className="flex items-center justify-between">
        <h1 className="text-lg font-bold text-replay-500">DevSession Replay</h1>
        <select value={selected.id} onChange={(e) => setSelected(captures.find((c) => c.id === e.target.value) || null)} className="bg-gray-800 border border-gray-700 rounded px-2 py-1 text-xs">
          {captures.map((c) => <option key={c.id} value={c.id}>{new Date(c.capturedAt).toLocaleTimeString()} — {c.errors.length} errors</option>)}
        </select>
      </header>
      <div className="flex gap-1">
        {(['console', 'network', 'errors'] as Tab[]).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`flex-1 px-2 py-1 text-xs rounded ${tab === t ? 'bg-replay-600 text-white' : 'bg-gray-700'}`}>{t} ({t === 'console' ? selected.console.length : t === 'network' ? selected.network.length : selected.errors.length})</button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto space-y-1 text-xs font-mono">
        {tab === 'console' && selected.console.map((c) => (
          <div key={c.id} className={`px-2 py-1 border-b border-gray-800 ${c.level === 'error' ? 'text-red-400' : c.level === 'warn' ? 'text-yellow-400' : 'text-gray-400'}`}>[{c.level}] {c.args.join(' ')}</div>
        ))}
        {tab === 'network' && selected.network.map((n) => (
          <div key={n.id} className="px-2 py-1 border-b border-gray-800"><span className={n.responseStatus >= 400 ? 'text-red-400' : 'text-green-400'}>{n.responseStatus || 'ERR'}</span> {n.method} <span className="text-gray-500">{n.url.slice(0, 60)}</span> <span className="text-gray-600">{n.duration}ms</span></div>
        ))}
        {tab === 'errors' && selected.errors.map((e) => (
          <div key={e.id} className="px-2 py-1 border-b border-gray-800 text-red-400"><b>{e.message}</b><pre className="text-gray-600 text-[10px] mt-1">{e.stack.slice(0, 200)}</pre></div>
        ))}
      </div>
      <div className="flex gap-1">
        <button onClick={() => copy(exportAiPrompt)} className="flex-1 px-2 py-1 text-xs bg-replay-700 hover:bg-replay-600 rounded">Copy for AI</button>
        <button onClick={() => copy(exportJson)} className="flex-1 px-2 py-1 text-xs bg-gray-700 hover:bg-gray-600 rounded">JSON</button>
        <button onClick={() => copy(exportHtml)} className="flex-1 px-2 py-1 text-xs bg-gray-700 hover:bg-gray-600 rounded">HTML</button>
      </div>
    </div>
  );
}
