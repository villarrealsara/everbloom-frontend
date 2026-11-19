// Pantalla Pedidos. GA8: el Cliente ve sus pedidos y el Administrador ve todos,
// puede filtrarlos por estado y cambiar el estado (PATCH /api/pedidos/:id/estado).
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import PiePagina from '../components/PiePagina.jsx';
import Mensaje from '../components/Mensaje.jsx';
import usarClaseCuerpo from '../utils/usarClaseCuerpo.js';
import usarMensaje from '../utils/usarMensaje.js';
import { formatearPrecio } from '../utils/validaciones.js';
import { listarPedidos, cambiarEstadoPedido, ESTADOS_PEDIDO } from '../services/pedidoService.js';
import { mensajeDeError } from '../services/api.js';
import { usarSesion } from '../context/SesionContext.jsx';

function MisPedidos() {
  usarClaseCuerpo('pg-inicio');
  const { esAdmin } = usarSesion();
  const [pedidos, setPedidos] = useState([]);
  const [estado, setEstado] = useState('');
  const [cargando, setCargando] = useState(true);
  const [mensaje, mostrarMensaje] = usarMensaje();

  useEffect(() => {
    setCargando(true);
    listarPedidos(estado)
      .then(setPedidos)
      .catch((e) => mostrarMensaje(mensajeDeError(e), 'error'))
      .finally(() => setCargando(false));
  }, [estado]); // eslint-disable-line react-hooks/exhaustive-deps

  async function cambiarEstado(pedido, nuevoEstado) {
    try {
      const actualizado = await cambiarEstadoPedido(pedido.idPedido, nuevoEstado);
      setPedidos(pedidos.map((p) => (p.idPedido === pedido.idPedido ? { ...p, estadoPedido: actualizado.estadoPedido } : p)));
      mostrarMensaje(`El pedido ${pedido.idPedido} quedó en "${nuevoEstado}".`, 'ok');
    } catch (e) {
      mostrarMensaje(mensajeDeError(e), 'error');
    }
  }

  return (
    <>
      <Navbar activo="pedidos" />
      <section className="panel-pedidos">
        <div className="panel-encabezado">
          <h1>{esAdmin ? 'Pedidos de la tienda' : 'Mis pedidos'}</h1>
          <label htmlFor="filtroEstado">Filtrar por estado</label>
          <select id="filtroEstado" value={estado} onChange={(e) => setEstado(e.target.value)}>
            <option value="">Todos</option>
            {ESTADOS_PEDIDO.map((x) => <option key={x} value={x}>{x}</option>)}
          </select>
        </div>
        {cargando && <p className="sin-resultados">Cargando pedidos…</p>}
        {!cargando && pedidos.length === 0 && (
          <p className="sin-resultados">No hay pedidos para mostrar. <Link to="/">Ir al catálogo</Link></p>
        )}
        {!cargando && pedidos.length > 0 && (
          <div className="tabla-contenedor">
            <table className="tabla">
              <thead>
                <tr>
                  <th>N.°</th>
                  {esAdmin && <th>Cliente</th>}
                  <th>Fecha</th>
                  <th>Total</th>
                  <th>Estado</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {pedidos.map((p) => (
                  <tr key={p.idPedido}>
                    <td>{p.idPedido}</td>
                    {esAdmin && <td>{p.cliente}</td>}
                    <td>{new Date(p.fechaPedido).toLocaleDateString('es-CO')}</td>
                    <td>{formatearPrecio(p.total)}</td>
                    <td>
                      {esAdmin && p.estadoPedido !== 'Entregado' ? (
                        <select aria-label={`Estado del pedido ${p.idPedido}`} value={p.estadoPedido}
                          onChange={(e) => cambiarEstado(p, e.target.value)}>
                          {ESTADOS_PEDIDO.map((x) => <option key={x} value={x}>{x}</option>)}
                        </select>
                      ) : (
                        <span className={`estado estado-${p.estadoPedido.replace(' ', '-').toLowerCase()}`}>{p.estadoPedido}</span>
                      )}
                    </td>
                    <td><Link to={`/pedidos/${p.idPedido}`}>Ver detalle</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <PiePagina />
      <Mensaje mensaje={mensaje} />
    </>
  );
}

export default MisPedidos;
