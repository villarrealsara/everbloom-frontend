// Pantalla Reporte (solo Administrador): resumen de ventas desde GET /api/reportes/resumen.
import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar.jsx';
import PiePagina from '../components/PiePagina.jsx';
import usarClaseCuerpo from '../utils/usarClaseCuerpo.js';
import { formatearPrecio } from '../utils/validaciones.js';
import { obtenerResumen } from '../services/pedidoService.js';
import { mensajeDeError } from '../services/api.js';

function Reporte() {
  usarClaseCuerpo('pg-inicio');
  const [resumen, setResumen] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    obtenerResumen().then(setResumen).catch((e) => setError(mensajeDeError(e)));
  }, []);

  return (
    <>
      <Navbar activo="reportes" />
      <section className="panel-pedidos">
        <div className="panel-encabezado"><h1>Reporte de ventas</h1></div>
        {error && <p className="sin-resultados" role="alert">{error}</p>}
        {!resumen && !error && <p className="sin-resultados">Cargando reporte…</p>}
        {resumen && (
          <>
            <div className="tarjetas-resumen">
              <div className="tarjeta-dato"><span>Pedidos</span><strong>{resumen.totalPedidos}</strong></div>
              <div className="tarjeta-dato"><span>Ventas totales</span><strong>{formatearPrecio(resumen.ventasTotales)}</strong></div>
            </div>
            <h2>Pedidos por estado</h2>
            <div className="tabla-contenedor">
              <table className="tabla">
                <thead><tr><th>Estado</th><th>Pedidos</th><th>Total</th></tr></thead>
                <tbody>
                  {resumen.porEstado.map((f) => (
                    <tr key={f.estadoPedido}><td>{f.estadoPedido}</td><td>{f.pedidos}</td><td>{formatearPrecio(f.total)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <h2>Productos más vendidos</h2>
            <div className="tabla-contenedor">
              <table className="tabla">
                <thead><tr><th>Producto</th><th>Unidades</th></tr></thead>
                <tbody>
                  {resumen.productosMasVendidos.map((f) => (
                    <tr key={f.idProducto}><td>{f.nombreProducto}</td><td>{f.unidades}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
      <PiePagina />
    </>
  );
}

export default Reporte;
