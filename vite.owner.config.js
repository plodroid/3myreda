import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Builds only the owner tools into owner-app/www for the Android app (see .github/workflows/owner-apk.yml).
export default defineConfig({
  root: 'app',
  base: './',
  publicDir: false,
  plugins: [react()],
  build: { outDir: '../owner-app/www', emptyOutDir: true, rollupOptions: { input: 'app/owner.html' } },
})
