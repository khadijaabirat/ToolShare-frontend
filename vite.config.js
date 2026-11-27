import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite = le serveur de développement et l'outil qui "compile" l'application.
// Le plugin React permet d'écrire du JSX et d'avoir le rechargement à chaud.
export default defineConfig({
  plugins: [react()],
});
