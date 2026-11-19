// Servicio de autenticación: registro, inicio de sesión y perfil contra la API (/api/auth).
import api from './api.js';

/** Crea una cuenta nueva. La API siempre la registra con rol Cliente. */
export async function registrar({ nombres, apellidos, correo, contrasena, telefono }) {
  const respuesta = await api.post('/auth/registro', {
    nombres, apellidos, correo, contrasena, telefono: telefono || undefined,
  });
  return respuesta.data;
}

/** Inicia sesión. Devuelve { token, usuario }. */
export async function iniciarSesion(correo, contrasena) {
  const respuesta = await api.post('/auth/login', { correo, contrasena });
  return respuesta.data;
}

/** Datos del usuario que tiene la sesión abierta (ruta privada). */
export async function obtenerPerfil() {
  const respuesta = await api.get('/auth/perfil');
  return respuesta.data.usuario;
}
