import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react()],
    server: {
      // Must match the backend Cors:AllowedOrigins and ClientApp:BaseUrl
      port: Number(env.VITE_DEV_PORT) || 5173,
      strictPort: true,
    },
    build: {
      rolldownOptions: {
        output: {
          // Libraries in their own cached files
          codeSplitting: {
            groups: [
              { name: 'mui', test: /node_modules[\\/](@mui|@emotion)/ },
              { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/ },
            ],
          },
        },
      },
    },
  }
})
