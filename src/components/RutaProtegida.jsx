// Componente RutaProtegida: deja ver la pantalla solo si hay sesión (y el rol correcto).
// Si no hay sesión, manda al login y recuerda a dónde quería ir la persona.
import { Navigate, useLocation } from 'react-router-dom';
import { usarSesion } from '../context/SesionContext.jsx';

function RutaProtegida({ children, rol }) {
  const { usuario } = usarSesion();
  const location = useLocation();
  if (!usuario) {
    return <Navigate to="/login" replace state={{ desde: location.pathname + location.search, aviso: 'Inicia sesión para continuar.' }} />;
  }
  if (rol && usuario.rol !== rol) {
    return <Navigate to="/" replace state={{ mensaje: 'No tienes permiso para entrar a esa pantalla.', tipo: 'error' }} />;
  }
  return children;
}

export default RutaProtegida;
