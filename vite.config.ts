import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@logic': '/src/logic',
      '@domain': '/src/domain',
      '@utils': '/src/utils',
      '@components': '/src/ui/components'
    }
  },
  server: {
    port: 5173,
    strictPort: true
  },
  preview: {
    port: 4173,
    strictPort: true
  }
});

