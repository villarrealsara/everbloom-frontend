// Pantalla Realizar pedido. GA8: el pedido se guarda de verdad en MySQL con la API (POST /api/pedidos).
// Se elige cantidad, empaque, color y mensaje de la tarjeta; el servidor calcula el total
// y descuenta el inventario dentro de una transacción.
import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import EncabezadoPedido from '../components/EncabezadoPedido.jsx';
import CampoFormulario from '../components/CampoFormulario.jsx';
import Mensaje from '../components/Mensaje.jsx';
import usarClaseCuerpo from '../utils/usarClaseCuerpo.js';
import usarMensaje from '../utils/usarMensaje.js';
import { formatearPrecio } from '../utils/validaciones.js';
import { obtenerProducto } from '../services/productoService.js';
import { listarEmpaques, crearPedido, leerProductoElegido } from '../services/pedidoService.js';
import { mensajeDeError } from '../services/api.js';
import { usarSesion } from '../context/SesionContext.jsx';

function RealizarPedido() {
  usarClaseCuerpo('pg-pedido');
  const navigate = useNavigate();
  const [parametros] = useSearchParams();
  const { usuario } = usarSesion();
  const idProducto = parametros.get('producto') || leerProductoElegido();
  const [producto, setProducto] = useState(null);
  const [empaques, setEmpaques] = useState([]);
  const [datos, setDatos] = useState({ cantidad: '1', idEmpaque: '', color: '', mensajeTarjeta: '' });
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [mensaje, mostrarMensaje] = usarMensaje();

  // Al iniciar: trae el producto elegido (con su inventario) y la lista de empaques.
  useEffect(() => {
    if (!idProducto) {
      navigate('/', { replace: true, state: { mensaje: 'Primero elige un producto del catálogo.', tipo: 'info' } });
      return;
    }
    obtenerProducto(idProducto)
      .then(setProducto)
      .catch((e) => mostrarMensaje(mensajeDeError(e), 'error'));
    listarEmpaques().then(setEmpaques).catch(() => setEmpaques([]));
  }, [idProducto]); // eslint-disable-line react-hooks/exhaustive-deps

  const cambiar = (campo) => (e) => setDatos({ ...datos, [campo]: e.target.value });

  const cantidad = Number(datos.cantidad) || 0;
  const empaque = empaques.find((x) => String(x.idEmpaque) === datos.idEmpaque);
  const subtotal = producto ? Number(producto.precio) * cantidad : 0;
  const disponibles = producto ? Number(producto.cantidad) : 0;

  function validar() {
    const nuevos = {
      cantidad: !Number.isInteger(cantidad) || cantidad < 1
        ? 'La cantidad debe ser un número entero mayor a cero.'
        : cantidad > disponibles ? `Solo hay ${disponibles} disponibles.` : '',
      mensajeTarjeta: datos.mensajeTarjeta.length > 255 ? 'El mensaje debe tener máximo 255 caracteres.' : '',
    };
    setErrores(nuevos);
    return Object.values(nuevos).every((x) => x === '');
  }

  async function enviar(e) {
    e.preventDefault();
    if (!validar()) {
      mostrarMensaje('Revisa los campos marcados en rojo.', 'error');
      return;
    }
    const item = { idProducto: producto.idProducto, cantidad };
    if (datos.idEmpaque) item.idEmpaque = Number(datos.idEmpaque);
    if (datos.color.trim()) item.color = datos.color.trim();
    if (datos.mensajeTarjeta.trim()) item.mensajeTarjeta = datos.mensajeTarjeta.trim();
    setEnviando(true);
    try {
      const pedido = await crearPedido([item]);
      navigate(`/pedidos/${pedido.idPedido}`, { state: { nuevo: true } });
    } catch (error) {
      // Por ejemplo 409: "No hay suficiente inventario..."
      mostrarMensaje(mensajeDeError(error), 'error');
      setEnviando(false);
    }
  }

  return (
    <>
      <EncabezadoPedido
        titulo="Realizar Pedido"
        texto="Elige la cantidad y personaliza tu regalo. El total y la disponibilidad los confirma el sistema al guardar."
      />
      <div className="order-body">
        <div className="order-summary">
          <h2>Resumen de tu pedido.</h2>
          <div className="summary-item">
            <p>🌷 {producto ? producto.nombreProducto : 'Cargando…'}</p>
            <span className="link">
              {producto ? `${formatearPrecio(producto.precio)} c/u · Disponibles: ${disponibles}` : ''}
            </span>
          </div>
          <hr className="summary-divider" />
          <div className="summary-item">
            <p>Subtotal ({cantidad || 0} und.):</p>
            <span className="link"><strong>{formatearPrecio(subtotal)}</strong></span>
            {empaque && <span className="link">Empaque: {empaque.nombreEmpaque}</span>}
          </div>
          <hr className="summary-divider" />
          <div className="summary-item">
            <p>Cliente:</p>
            <span className="link">{usuario.nombres} {usuario.apellidos} · {usuario.correo}</span>
          </div>
          <div className="summary-item">
            <p>Fecha de entrega:</p>
            <span className="link">Estimada: 3–5 días hábiles</span>
          </div>
        </div>
        <div className="order-form-box">
          <form noValidate onSubmit={enviar}>
            <CampoFormulario id="cantidad" tipo="number" etiqueta="Cantidad *" min="1" step="1"
              valor={datos.cantidad} onCambio={cambiar('cantidad')} error={errores.cantidad} />
            <CampoFormulario id="idEmpaque" tipo="select" etiqueta="Empaque de regalo"
              valor={datos.idEmpaque} onCambio={cambiar('idEmpaque')}>
              <option value="">Sin empaque</option>
              {empaques.map((x) => (
                <option key={x.idEmpaque} value={x.idEmpaque}>
                  {x.nombreEmpaque} (+{formatearPrecio(x.precioExtra)})
                </option>
              ))}
            </CampoFormulario>
            <CampoFormulario id="color" etiqueta="Color preferido" placeholder="Ej: Rojo"
              maxLength={50} valor={datos.color} onCambio={cambiar('color')} />
            <CampoFormulario id="mensajeTarjeta" tipo="textarea" etiqueta="Mensaje para la tarjeta"
              placeholder="Ej: Feliz cumpleaños" valor={datos.mensajeTarjeta}
              onCambio={cambiar('mensajeTarjeta')} error={errores.mensajeTarjeta} />
            <div className="order-actions">
              <button type="button" className="btn btn-outline" onClick={() => navigate('/')}>Cancelar pedido</button>
              <button type="submit" className="btn btn-primary" disabled={!producto || enviando}>
                {enviando ? 'Guardando…' : 'Confirmar pedido'}
              </button>
            </div>
          </form>
        </div>
      </div>
      <div className="order-footer">
        2026 - Everbloom © — Política de Privacidad · Términos y Condiciones
      </div>
      <Mensaje mensaje={mensaje} />
    </>
  );
}

export default RealizarPedido;
