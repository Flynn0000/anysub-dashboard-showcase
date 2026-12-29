import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serves a project site at https://<user>.github.io/<repo>/,
// so the app must be built with base = '/<repo>/'. Change this if you rename
// the repo. For a custom domain or a user/org root page, set base to '/'.
//
// You can also override it at build time without editing this file:
//   BASE_PATH=/my-repo/ npm run build
export default defineConfig({
  base: process.env.BASE_PATH || '/anysub-dashboard-showcase/',
  plugins: [react()],
})
