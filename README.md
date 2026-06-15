# DevSession Replay

> Zero-setup browser debugging — captures console, network, errors as shareable artifacts. AI-ready export. Chrome + Firefox.

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Chrome MV3](https://img.shields.io/badge/Chrome-MV3-blue.svg)](https://developer.chrome.com/docs/extensions/mv3/)
[![Firefox](https://img.shields.io/badge/Firefox-MV2%2B-orange.svg)](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions)

## The Problem

When you hit a bug during development, the context disappears — console logs scroll away, network requests vanish on navigation, and there's no way to package "what just happened" for a teammate or AI assistant.

## Features

- **Always-on recording** — Captures console, network (fetch/XHR), and errors in a circular buffer (constant memory)
- **One-click capture** — Press `Alt+Shift+D` or click "Capture Now" to snapshot the last 60 seconds
- **Auto-capture on error** — Optionally triggers on uncaught exceptions
- **AI-ready export** — "Copy for AI" formats errors + failed requests as a structured prompt
- **Privacy-first** — Auto-redacts auth headers, cookies, passwords. All data stays local.
- **Multiple exports** — Self-contained HTML report, JSON, or AI prompt
- **Cross-browser** — Chrome + Firefox via WXT framework

## Quick Start

```bash
git clone https://github.com/rishapgandhi/devsession-replay
cd devsession-replay
npm install --legacy-peer-deps
npm run dev          # Chrome dev mode
npm run dev:firefox  # Firefox dev mode
```

## Architecture

```
Page (MAIN world)         Content Script (ISOLATED)       Background
─────────────────         ──────────────────────────      ──────────
console/fetch/error  →→   window.postMessage relay  →→    CircularBuffer
                                                          ↓ (on trigger)
                                                          CaptureArtifact → Storage
                                                          ↓
                                                          Side Panel / Export
```

## How It Works

1. **Injected script** (MAIN world) monkey-patches `console.*`, `fetch`, and error listeners
2. **Content script** (ISOLATED) relays messages to the background service worker
3. **Background** stores entries in a circular buffer (constant memory, last 60s)
4. **Trigger** (manual or auto) drains the buffer into a `CaptureArtifact`
5. **Side panel** displays captures with console/network/errors tabs
6. **Export** as AI prompt, JSON, or self-contained HTML

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | [WXT](https://wxt.dev/) |
| UI | React 18 + TypeScript |
| Styling | Tailwind CSS |
| State | Zustand |
| Data Structure | Custom CircularBuffer |
| Testing | Vitest |

## Contributing

Issues and PRs welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT © [Rishap Gandhi](https://github.com/rishapgandhi)
