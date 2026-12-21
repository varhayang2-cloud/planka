import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const CIBLE_API = process.env.API_PROXY_TARGET || 'http://localhost:4000';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    proxy: {
      '/api': {
        target: CIBLE_API,
        changeOrigin: true,
      },
    },
  },
});
