import type { CaptureArtifact } from './types';

export function exportJson(artifact: CaptureArtifact): string {
  return JSON.stringify(artifact, null, 2);
}

export function exportAiPrompt(artifact: CaptureArtifact): string {
  const errors = artifact.errors.map((e) => `[${e.type}] ${e.message}\n${e.stack}`).join('\n\n');
  const failedNetwork = artifact.network
    .filter((n) => n.responseStatus >= 400 || n.error)
    .map((n) => `${n.method} ${n.url} → ${n.error || n.responseStatus} (${n.duration}ms)`)
    .join('\n');
  const recentConsole = artifact.console
    .filter((c) => c.level === 'error' || c.level === 'warn')
    .slice(-20)
    .map((c) => `[${c.level}] ${c.args.join(' ')}`)
    .join('\n');

  return `<debugging_context>
<page>${artifact.pageUrl}</page>
<captured_at>${new Date(artifact.capturedAt).toISOString()}</captured_at>

<errors>
${errors || 'None'}
</errors>

<failed_requests>
${failedNetwork || 'None'}
</failed_requests>

<console_warnings_errors>
${recentConsole || 'None'}
</console_warnings_errors>
</debugging_context>`;
}

export function exportHtml(artifact: CaptureArtifact): string {
  const consoleHtml = artifact.console
    .map((c) => {
      const color = c.level === 'error' ? '#f87171' : c.level === 'warn' ? '#fbbf24' : '#9ca3af';
      return `<div style="color:${color};border-bottom:1px solid #333;padding:4px 0;font-size:12px"><b>[${c.level}]</b> ${escapeHtml(c.args.join(' '))}</div>`;
    })
    .join('');
  const networkHtml = artifact.network
    .map((n) => {
      const color = n.responseStatus >= 400 ? '#f87171' : '#4ade80';
      return `<div style="border-bottom:1px solid #333;padding:4px 0;font-size:12px"><span style="color:${color}">${n.responseStatus}</span> ${n.method} ${escapeHtml(n.url)} <span style="color:#9ca3af">${n.duration}ms</span></div>`;
    })
    .join('');

  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>DevSession Capture — ${new Date(artifact.capturedAt).toLocaleString()}</title>
<style>body{background:#111;color:#eee;font-family:monospace;padding:20px;margin:0}h1{color:#f97316}h2{color:#888;border-bottom:1px solid #333;padding-bottom:8px;margin-top:24px}.meta{color:#666;font-size:12px}</style></head>
<body><h1>DevSession Capture</h1>
<p class="meta">${artifact.pageUrl} — ${new Date(artifact.capturedAt).toISOString()} — ${artifact.userAgent}</p>
<h2>Console (${artifact.console.length})</h2>${consoleHtml}
<h2>Network (${artifact.network.length})</h2>${networkHtml}
<h2>Errors (${artifact.errors.length})</h2>${artifact.errors.map((e) => `<div style="color:#f87171;margin-bottom:12px"><b>${e.message}</b><pre style="color:#888;font-size:11px">${escapeHtml(e.stack)}</pre></div>`).join('')}
</body></html>`;
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
