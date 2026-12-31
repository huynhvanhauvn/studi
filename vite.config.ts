import author from './scripts/author-server.mjs'
import { defineConfig } from 'vite'

const base = (process.env.VITE_BASE_PATH || '/').replace(/\/?$/, '/')
export default defineConfig({ base, server: {
  fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.studi-local/**'] },
  watch: { ignored: ['**/.studi-local/**'] }
}, plugins: [author] })
