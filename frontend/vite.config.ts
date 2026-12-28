import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, 'API_');
  // Same-origin /api requests in the browser, so the backend needs no CORS setup.
  const proxy = { '/api': env.API_PROXY_TARGET || 'http://127.0.0.1:5000' };

  return {
    plugins: [react(), tailwindcss()],
    server: { port: 5173, proxy },
    preview: { port: 4173, proxy },
  };
});
