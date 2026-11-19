// Servicio de productos: CRUD e inventario contra la API (/api/productos).
// Crear, editar, eliminar y cambiar inventario solo los puede hacer el Administrador.
import api from './api.js';

/** LEER: lista de productos, con búsqueda por nombre y filtro por categoría (opcionales). */
export async function listarProductos(busqueda = '', idCategoria = '') {
  const params = {};
  if (busqueda) params.busqueda = busqueda;
  if (idCategoria) params.idCategoria = idCategoria;
  const respuesta = await api.get('/productos', { params });
  return respuesta.data;
}

/** LEER: un producto por su id (trae la cantidad disponible en inventario). */
export async function obtenerProducto(id) {
  const respuesta = await api.get(`/productos/${id}`);
  return respuesta.data;
}

/** CREAR: guarda un producto nuevo con su inventario inicial. */
export async function crearProducto(producto) {
  const respuesta = await api.post('/productos', producto);
  return respuesta.data;
}

/** ACTUALIZAR: guarda los cambios de un producto. */
export async function actualizarProducto(id, producto) {
  const respuesta = await api.put(`/productos/${id}`, producto);
  return respuesta.data;
}

/** INVENTARIO: cambia la cantidad disponible. */
export async function cambiarInventario(id, cantidad) {
  const respuesta = await api.put(`/productos/${id}/inventario`, { cantidad });
  return respuesta.data;
}

/** ELIMINAR: borra un producto (la API no deja si ya está en un pedido). */
export async function eliminarProducto(id) {
  await api.delete(`/productos/${id}`);
}
