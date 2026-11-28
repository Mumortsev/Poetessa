import { defineConfig } from 'vite'

export default defineConfig({
  base: '/Poetessa/',
  build: { manifest: true },
  esbuild: { jsx: 'automatic' },
})
