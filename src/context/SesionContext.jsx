// Contexto de sesión: guarda quién inició sesión y lo comparte con todas las pantallas.
// Así el menú, las tarjetas y las rutas protegidas saben si la persona es Cliente o Administrador.
import { createContext, useContext, useState, useEffect } from 'react';
import { leerSesion, guardarSesion, borrarSesion } from '../services/sesion.js';
import { iniciarSesion } from '../services/authService.js';

const SesionContext = createContext(null);

export function ProveedorSesion({ children }) {
  const [sesion, setSesion] = useState(leerSesion());

  // Si la API responde 401 (token vencido), el interceptor avisa y aquí se limpia la sesión.
  useEffect(() => {
    const alVencer = () => setSesion(null);
    window.addEventListener('sesion-vencida', alVencer);
    return () => window.removeEventListener('sesion-vencida', alVencer);
  }, []);

  async function entrar(correo, contrasena) {
    const datos = await iniciarSesion(correo, contrasena);
    guardarSesion(datos);
    setSesion(datos);
    return datos.usuario;
  }

  function salir() {
    borrarSesion();
    setSesion(null);
  }

  const usuario = sesion ? sesion.usuario : null;
  const valor = {
    usuario,
    estaConectado: Boolean(usuario),
    esAdmin: Boolean(usuario && usuario.rol === 'Administrador'),
    entrar,
    salir,
  };
  return <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>;
}

/** Hook para usar la sesión en cualquier componente. */
export function usarSesion() {
  return useContext(SesionContext);
}
