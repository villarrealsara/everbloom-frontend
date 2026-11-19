// Componente NavSuperior: encabezado sencillo de las pantallas de pedido y 404.
import { Link } from 'react-router-dom';
import { usarSesion } from '../context/SesionContext.jsx';

function NavSuperior({ subtitulo }) {
  const { usuario } = usarSesion();
  return (
    <div className="top-nav">
      {subtitulo ? (
        <div className="brand">EverBloom <small>{subtitulo}</small></div>
      ) : (
        <span className="brand">EverBloom</span>
      )}
      <nav>
        <Link to="/">Catálogo</Link>
        {usuario && <Link to="/pedidos">Pedidos</Link>}
      </nav>
    </div>
  );
}

export default NavSuperior;
