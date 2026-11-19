// Configuración de axios: todas las peticiones a la API salen de aquí.
// GA8: ahora se agrega el token (JWT) en cada petición y se maneja la sesión vencida.
import axios from 'axios';
import { leerSesion, borrarSesion } from './sesion.js';

// En desarrollo, Vite manda "/api" a la API de Express (ver vite.config.js).
// En producción se puede cambiar con la variable VITE_API_URL.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Interceptor de salida: si hay sesión, pone el encabezado Authorization: Bearer <token>.
api.interceptors.request.use((config) => {
  const sesion = leerSesion();
  if (sesion && sesion.token) {
    config.headers.Authorization = `Bearer ${sesion.token}`;
  }
  return config;
});

// Interceptor de respuesta: si el token venció (401 en una ruta privada), se cierra la sesión.
api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const url = error.config ? error.config.url : '';
    if (error.response && error.response.status === 401 && !url.includes('/auth/login')) {
      borrarSesion();
      window.dispatchEvent(new Event('sesion-vencida'));
    }
    return Promise.reject(error);
  },
);

/** Saca el mensaje de error que manda la API (o uno por defecto si no hay conexión). */
export function mensajeDeError(error) {
  const datos = error.response && error.response.data;
  if (datos && datos.error) {
    return datos.detalles && datos.detalles.length ? `${datos.error} ${datos.detalles.join(' ')}` : datos.error;
  }
  return 'No se pudo conectar con el servidor. Revisa que la API esté encendida.';
}

export default api;
