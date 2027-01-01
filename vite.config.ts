import { defineConfig } from 'vite';

import ceremony from './public/assets/water45/ceremony.json';

// Read the public manifest once in the configuration, preserving its original URL for Phaser.
const ceremonyModule = 'virtual:water45-ceremony?raw';
export default defineConfig({
  plugins: [{
    name: 'mopzania-water-ceremony',
    enforce: 'pre',
    resolveId(id) {
      if (id === ceremonyModule) return '\0' + ceremonyModule;
    },
    load(id) {
      if (id === '\0' + ceremonyModule) {
        return 'export default ' + JSON.stringify(JSON.stringify(ceremony)) + ';';
      }
    },
  }],
  base: './',
  build: {
    rollupOptions: {
      output: { manualChunks: { phaser: ['phaser'] } },
    },
  },
});
