import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite = le serveur de développement et l'outil qui "compile" l'application.
// Le plugin React permet d'écrire du JSX et d'avoir le rechargement à chaud.
export default defineConfig({
  plugins: [react()],
  server: {
    // Le backend n'a pas de CORS : Vite relaye les appels "/api" vers le port 3000.
    // Ainsi le navigateur croit parler à la même origine.
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
});
