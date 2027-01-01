import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: './' makes the built dist/ work from any folder or host, not just a domain root.
export default defineConfig({
  plugins: [react()],
  base: './',
})
