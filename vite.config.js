import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { cspString } from './security-headers.js'

// Bake a Content-Security-Policy <meta> into the production index.html so the
// app is protected even on hosts that cannot set headers. Build only: the dev
// server needs inline scripts and websockets for hot reload.
const cspMeta = () => ({
  name: 'tabang-csp-meta',
  apply: 'build',
  transformIndexHtml: (html) =>
    html.replace(
      '<meta charset="UTF-8" />',
      `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${cspString()}" />`
    ),
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), cspMeta()],
  build: { sourcemap: false },
})
