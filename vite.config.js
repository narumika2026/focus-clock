import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Focus Clock - 集中時計',
        short_name: 'Focus Clock',
        description: '時計の速度を上げて集中力を高めるポモドーロタイマー',
        theme_color: '#0d0d1f',
        background_color: '#0d0d1f',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
      },
    }),
  ],
})
