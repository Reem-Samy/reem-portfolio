import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Three.js (~580 kB, ~150 kB gzipped) ships in its own lazily loaded chunk for the
    // Home intro badge and is fetched while the preloader runs, so it is allowed past
    // the default 500 kB warning.
    chunkSizeWarningLimit: 650,
  },
})
