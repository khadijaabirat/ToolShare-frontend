import axios from 'axios';

// Une seule instance Axios pour toute l'application.
// En développement, Vite redirige "/api" vers http://localhost:3000 (voir vite.config.js).
// En production, on pourra définir VITE_API_URL avec l'URL complète du backend.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

export default api;
