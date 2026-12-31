import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const projectPages = ['centable', 'charmed-code', 'wildbalance'].flatMap((slug) => [
  `projects/${slug}/index.html`,
  `fr/projects/${slug}/index.html`,
])

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/',
  build: {
    rollupOptions: { input: ['index.html', 'fr/index.html', ...projectPages] },
  },
})
