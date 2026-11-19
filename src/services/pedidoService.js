// Servicio de pedidos: ahora el pedido se guarda en MySQL a través de la API (/api/pedidos).
import api from './api.js';

const CLAVE = 'eb_producto_elegido';

/** Recuerda qué producto eligió la persona en el catálogo antes de ir al formulario. */
export function guardarProductoElegido(producto) {
  try {
    localStorage.setItem(CLAVE, String(producto.idProducto));
  } catch {
    /* sin almacenamiento, se usa la dirección con ?producto= */
  }
}

export function leerProductoElegido() {
  try {
    return localStorage.getItem(CLAVE);
  } catch {
    return null;
  }
}

/** Empaques de regalo que se pueden escoger (público). */
export async function listarEmpaques() {
  const respuesta = await api.get('/empaques');
  return respuesta.data;
}

/** CREAR: registra el pedido. El servidor calcula el total y descuenta el inventario. */
export async function crearPedido(items) {
  const respuesta = await api.post('/pedidos', { items });
  return respuesta.data;
}

/** LEER: Cliente ve sus pedidos; Administrador ve todos. Filtro opcional por estado. */
export async function listarPedidos(estado = '') {
  const respuesta = await api.get('/pedidos', { params: estado ? { estado } : {} });
  return respuesta.data;
}

/** LEER: un pedido con sus productos. */
export async function obtenerPedido(id) {
  const respuesta = await api.get(`/pedidos/${id}`);
  return respuesta.data;
}

/** ACTUALIZAR: cambia el estado del pedido (solo Administrador). */
export async function cambiarEstadoPedido(id, estadoPedido) {
  const respuesta = await api.patch(`/pedidos/${id}/estado`, { estadoPedido });
  return respuesta.data;
}

/** Reporte: resumen de ventas (solo Administrador). */
export async function obtenerResumen() {
  const respuesta = await api.get('/reportes/resumen');
  return respuesta.data;
}

export const ESTADOS_PEDIDO = ['Pendiente', 'En proceso', 'Enviado', 'Entregado'];
