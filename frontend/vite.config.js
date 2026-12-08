import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Tier 1: The Dining Room (React + Vite SPA on Port :5173)
// Vite serves our frontend UI and sends API calls to Laravel on :8000.
export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
  },
});
