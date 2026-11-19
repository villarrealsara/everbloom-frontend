// Pantalla Detalle / Pedido confirmado. GA8: los datos vienen de la API (GET /api/pedidos/:id).
// Si el pedido se acaba de crear, muestra el mensaje de agradecimiento.
import { useState, useEffect } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import NavSuperior from '../components/NavSuperior.jsx';
import CirculoVerificado from '../components/CirculoVerificado.jsx';
import Mensaje from '../components/Mensaje.jsx';
import usarClaseCuerpo from '../utils/usarClaseCuerpo.js';
import usarMensaje from '../utils/usarMensaje.js';
import { formatearPrecio } from '../utils/validaciones.js';
import { obtenerPedido } from '../services/pedidoService.js';
import { mensajeDeError } from '../services/api.js';

function PedidoConfirmado() {
  usarClaseCuerpo('pg-confirmado');
  const { id } = useParams();
  const location = useLocation();
  const esNuevo = Boolean(location.state && location.state.nuevo);
  const [pedido, setPedido] = useState(null);
  const [error, setError] = useState('');
  const [mensaje] = usarMensaje();

  useEffect(() => {
    obtenerPedido(id).then(setPedido).catch((e) => setError(mensajeDeError(e)));
  }, [id]);

  if (error) {
    return (
      <>
        <NavSuperior />
        <div className="confirm-section"><div className="confirm-left">
          <h1 className="confirm-title">No encontramos el pedido</h1>
          <p role="alert">{error}</p>
          <Link className="btn btn-outline" to="/pedidos">Ver mis pedidos</Link>
        </div></div>
      </>
    );
  }
  if (!pedido) return <><NavSuperior /><p className="sin-resultados">Cargando pedido…</p></>;

  const fecha = new Date(pedido.fechaPedido).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <>
      <NavSuperior />
      <div className="confirm-section">
        <div className="confirm-left">
          <p className="confirm-intro">{esNuevo ? '¡Gracias por tu compra!' : 'Detalle del pedido'}</p>
          <h1 className="confirm-title">
            {esNuevo ? <>Pedido Realizado<br />Correctamente</> : <>Pedido N.° {pedido.idPedido}</>}
          </h1>
          <div className="confirm-data">
            <p>Número de Pedido: <strong id="numPedido">#{pedido.idPedido}</strong></p>
            <p>Fecha: <strong>{fecha}</strong></p>
            <p>Estado: <strong>{pedido.estadoPedido}</strong></p>
            <p>Contacto: <strong>hola@everbloom.com</strong></p>
          </div>
          <div className="client-info">
            <h3>Datos del pedido</h3>
            <p><strong>Cliente:</strong> <span>{pedido.cliente}</span></p>
            {pedido.items.map((item) => (
              <p key={item.idDetalle}>
                <strong>Producto:</strong> <span>{item.nombreProducto} × {item.cantidad} — {formatearPrecio(item.precioUnitario)} c/u</span>
                {item.color && <><br /><strong>Color:</strong> <span>{item.color}</span></>}
                {item.mensajeTarjeta && <><br /><strong>Tarjeta:</strong> <span>{item.mensajeTarjeta}</span></>}
              </p>
            ))}
            <p><strong>Total:</strong> <span>{formatearPrecio(pedido.total)}</span></p>
          </div>
          <div className="confirm-actions">
            <Link className="btn btn-outline" to="/">Volver al Catálogo</Link>
            <Link className="btn btn-primary" to="/pedidos">Ver mis pedidos</Link>
          </div>
        </div>
        <CirculoVerificado />
      </div>
      <Mensaje mensaje={mensaje} />
    </>
  );
}

export default PedidoConfirmado;
