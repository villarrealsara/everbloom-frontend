// Componente Navbar: menú de arriba. GA8: muestra opciones según la sesión y el rol.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { usarSesion } from '../context/SesionContext.jsx';

function Navbar({ activo = 'inicio' }) {
  const [abierto, setAbierto] = useState(false);
  const { usuario, esAdmin, salir } = usarSesion();
  const navigate = useNavigate();
  const cerrar = () => setAbierto(false);
  const clase = (nombre) => (activo === nombre ? 'active' : '');

  function cerrarSesion() {
    salir();
    navigate('/', { state: { mensaje: 'Cerraste sesión. ¡Vuelve pronto!' } });
  }

  return (
    <nav className="navbar" aria-label="Menú principal">
      <div className="navbar-logo">
        <span>EverBloom</span>
      </div>
      <button
        className="hamburger"
        type="button"
        aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
        aria-controls="navLinks"
        aria-expanded={abierto}
        onClick={() => setAbierto(!abierto)}
      >
        <span></span><span></span><span></span>
      </button>
      <ul className={`navbar-links${abierto ? ' open' : ''}`} id="navLinks" onClick={cerrar}>
        <li><Link to="/" className={clase('inicio')}>Catálogo</Link></li>
        {esAdmin && <li><Link to="/productos/nuevo" className={clase('nuevo')}>Nuevo producto</Link></li>}
        {usuario && <li><Link to="/pedidos" className={clase('pedidos')}>{esAdmin ? 'Pedidos' : 'Mis pedidos'}</Link></li>}
        {esAdmin && <li><Link to="/reportes" className={clase('reportes')}>Reporte</Link></li>}
        {usuario ? (
          <>
            <li><span className="navbar-usuario">Hola, {usuario.nombres} ({usuario.rol})</span></li>
            <li><button type="button" className="navbar-salir" onClick={cerrarSesion}>Cerrar sesión</button></li>
          </>
        ) : (
          <li><Link to="/login" className={clase('login')}>Iniciar sesión</Link></li>
        )}
      </ul>
    </nav>
  );
}

export default Navbar;
