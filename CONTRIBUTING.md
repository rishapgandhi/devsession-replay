# Contributing to DevSession Replay

## Development

```bash
npm install --legacy-peer-deps
npm run dev          # Chrome hot-reload
npm run dev:firefox  # Firefox hot-reload
npm test             # Unit tests
```

## Pull Request Process

1. Fork and create a branch from `main`
2. Ensure tests pass (`npm test`) and build passes (`npm run build`)
3. Submit a PR with a clear description

## Architecture Notes

- `entrypoints/injected.content.ts` runs in MAIN world (patches page globals)
- `entrypoints/content.ts` runs in ISOLATED world (relays messages)
- `entrypoints/background.ts` coordinates buffers and captures
