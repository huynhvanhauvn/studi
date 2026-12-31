import { defineConfig } from 'vite'
export default defineConfig({
  server: { proxy: { '/api': `http://127.0.0.1:${process.env.STUDI_FDE_API_PORT ?? 4179}` } },
})
