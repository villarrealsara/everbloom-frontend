// Guarda la sesión (token y datos del usuario) en el navegador para no perderla al recargar.
const CLAVE = 'eb_sesion';

export function leerSesion() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) || null;
  } catch {
    return null;
  }
}

export function guardarSesion(sesion) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(sesion));
  } catch {
    /* si el navegador no deja guardar, la sesión dura mientras la página esté abierta */
  }
}

export function borrarSesion() {
  try {
    localStorage.removeItem(CLAVE);
  } catch {
    /* nada que hacer */
  }
}
