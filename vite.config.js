import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

const poems = JSON.parse(readFileSync(new URL('./src/data/poems.json', import.meta.url), 'utf8'))
const featured = poems.slice(0, 3).map(({ id, title, category, date, time }, index) => ({
  id, title, category, date, time, number: index + 1,
  longest: Math.max(1, ...title.split(/\s+/).map((word) => word.length)),
}))

export default defineConfig({
  base: '/Poetessa/',
  build: { manifest: true },
  esbuild: { jsx: 'automatic' },
  define: { __FEATURED_POEMS__: JSON.stringify(featured) },
})
