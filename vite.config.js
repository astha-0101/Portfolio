import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The 3D scene is lazy-loaded (React.lazy), so three / R3F / drei stay out of the first paint chunk.
export default defineConfig({
  plugins: [react()],
  build: { chunkSizeWarningLimit: 1400 },
});
