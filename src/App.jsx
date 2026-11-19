// App.jsx: una ruta por cada pantalla. GA8: las rutas privadas usan RutaProtegida.
import { Routes, Route } from 'react-router-dom';
import Inicio from './pages/Inicio.jsx';
import Login from './pages/Login.jsx';
import CrearCuenta from './pages/CrearCuenta.jsx';
import RecuperarContrasena from './pages/RecuperarContrasena.jsx';
import RealizarPedido from './pages/RealizarPedido.jsx';
import PedidoConfirmado from './pages/PedidoConfirmado.jsx';
import MisPedidos from './pages/MisPedidos.jsx';
import Reporte from './pages/Reporte.jsx';
import ProductoFormulario from './pages/ProductoFormulario.jsx';
import NoEncontrada from './pages/NoEncontrada.jsx';
import RutaProtegida from './components/RutaProtegida.jsx';

function App() {
  return (
    <Routes>
      {/* Públicas */}
      <Route path="/" element={<Inicio />} />
      <Route path="/login" element={<Login />} />
      <Route path="/crear-cuenta" element={<CrearCuenta />} />
      <Route path="/recuperar-contrasena" element={<RecuperarContrasena />} />
      {/* Con sesión (Cliente o Administrador) */}
      <Route path="/realizar-pedido" element={<RutaProtegida><RealizarPedido /></RutaProtegida>} />
      <Route path="/pedidos" element={<RutaProtegida><MisPedidos /></RutaProtegida>} />
      <Route path="/pedidos/:id" element={<RutaProtegida><PedidoConfirmado /></RutaProtegida>} />
      {/* Solo Administrador */}
      <Route path="/productos/nuevo" element={<RutaProtegida rol="Administrador"><ProductoFormulario /></RutaProtegida>} />
      <Route path="/productos/:id/editar" element={<RutaProtegida rol="Administrador"><ProductoFormulario /></RutaProtegida>} />
      <Route path="/reportes" element={<RutaProtegida rol="Administrador"><Reporte /></RutaProtegida>} />
      {/* Cualquier otra dirección muestra la pantalla 404 */}
      <Route path="*" element={<NoEncontrada />} />
    </Routes>
  );
}

export default App;
