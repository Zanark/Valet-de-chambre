import { defineConfig } from 'vite';

export default defineConfig({
  base: '/Valet-de-chambre/',
  build: {
    rollupOptions: {
      output: {
        manualChunks: { three: ['three'] },
      },
    },
  },
});
