import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    headers: { 'Content-Type': 'application/json' }
});

// ── Intercepteur requête : ajouter le token JWT ──────────────
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
        
    },
    (error) => Promise.reject(error)
);

// ── Intercepteur réponse : gérer l'expiration du token ───────
/*api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401 || error.response?.status === 403) {
            const data = error.response?.data;
            // Rediriger vers changement de mot de passe si 1ère connexion
            if (data?.mustChangePassword) {
                window.location.href = '/change-password';
                return Promise.reject(error);
            }

            if (error.config?.headers?.['x-skip-logout']) {
                return Promise.reject(error);
            }
            // Token expiré → déconnexion automatique
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.dispatchEvent(new Event('auth:logout')); // ✅ pas de reload
            
        }
        return Promise.reject(error);
    }
);*/

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    if (status === 401 || status === 403) {
      // ⛔ NE PAS déconnecter si on a demandé de skip
      if (error.config?.headers?.['x-skip-logout']) {
        return Promise.reject(error);
      }

      const data = error.response?.data;

      if (data?.mustChangePassword) {
        window.location.href = '/employee/change-password';
        return Promise.reject(error);
      }

      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.dispatchEvent(new Event('auth:logout'));
    }

    return Promise.reject(error);
  }
);

export default api;