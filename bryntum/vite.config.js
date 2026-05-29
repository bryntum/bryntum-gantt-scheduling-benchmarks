import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    include: ['@bryntum/gantt', '@bryntum/gantt-react']
  },
  server: {
    port: 5173,
    strictPort: true,
    hmr: {
      overlay: false
    },
    open: false
  }
});
