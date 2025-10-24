import axios, { AxiosHeaders } from 'axios';

// Utilidad para leer el token CSRF almacenado en cookie (double-submit cookie)
function getCsrfToken(): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/(?:^|; )csrfToken=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

const withCredsEnv = (process.env.NEXT_PUBLIC_WITH_CREDENTIALS || 'false').toLowerCase();

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
  // Habilita credenciales sólo si está explicitado por variable de entorno (evita fugas en HTTP)
  withCredentials: withCredsEnv === 'true',
});

api.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  if (!config.headers) {
    config.headers = new AxiosHeaders();
  }

  // Authorization Bearer si existe sesión
  if (token) {
    if (config.headers instanceof AxiosHeaders) {
      config.headers.set('Authorization', `Bearer ${token}`);
    } else {
      (config.headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
    }
  }

  // CSRF: adjunta X-CSRF-Token si backend emite cookie csrfToken
  const csrf = getCsrfToken();
  if (csrf) {
    if (config.headers instanceof AxiosHeaders) {
      config.headers.set('X-CSRF-Token', csrf);
    } else {
      (config.headers as Record<string, string>)['X-CSRF-Token'] = csrf;
    }
  }

  return config;
});

export default api;