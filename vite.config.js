import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Source lives in app/. The build is written to the repo root so GitHub Pages
// (deploy from branch, root folder) serves it with no extra setup.
export default defineConfig({
  root: 'app',
  base: './',
  publicDir: false,
  plugins: [react()],
  build: { outDir: '..', emptyOutDir: false, assetsDir: 'build' },
})
