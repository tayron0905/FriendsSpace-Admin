import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ command }) => ({
  // Keep the GitHub Pages path for the website. Android uses relative asset paths
  // so the exact same React UI works from Capacitor's local app bundle.
  base: process.env.CAPACITOR_BUILD === 'true'
    ? './'
    : command === 'build'
      ? '/FriendsSpace-Admin/'
      : '/',
  plugins: [react()],
}))
