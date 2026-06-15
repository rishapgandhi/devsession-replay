import { defineConfig } from 'wxt';
import react from '@vitejs/plugin-react';

export default defineConfig({
  vite: () => ({ plugins: [react()] }),
  manifest: {
    name: 'DevSession Replay',
    description: 'Zero-setup browser debugging — captures console, network, errors as shareable artifacts. AI-ready export.',
    permissions: ['storage', 'activeTab', 'sidePanel', 'scripting'],
    commands: {
      'capture-session': {
        suggested_key: { default: 'Alt+Shift+D' },
        description: 'Capture debugging session',
      },
    },
  },
});
