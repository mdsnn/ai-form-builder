import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/forms': 'http://localhost:8005',
      '/ai':    'http://localhost:8005',
      '/stats': 'http://localhost:8005',
    },
  },
});
