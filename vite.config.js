import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    // redirect all 404s back to index.html so React Router handles them
    historyApiFallback: true,
  },
})
