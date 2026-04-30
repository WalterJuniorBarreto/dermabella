import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite' // 🚨 IMPORTAMOS EL NUEVO MOTOR

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(), // 🚨 LO ACTIVAMOS AQUÍ
  ],
})