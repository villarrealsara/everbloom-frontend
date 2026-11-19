// Pantalla Iniciar sesión. GA8: ya no es simulada; valida contra la API (/api/auth/login)
// y guarda el token para usarlo en las demás peticiones.
import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import CampoFormulario from '../components/CampoFormulario.jsx';
import Mensaje from '../components/Mensaje.jsx';
import usarClaseCuerpo from '../utils/usarClaseCuerpo.js';
import usarMensaje from '../utils/usarMensaje.js';
import { validarCorreo } from '../utils/validaciones.js';
import { usarSesion } from '../context/SesionContext.jsx';
import { mensajeDeError } from '../services/api.js';
import imagenLogin from '../assets/img/flores-inicio-sesion.jpg';

function Login() {
  usarClaseCuerpo('pg-login');
  const navigate = useNavigate();
  const location = useLocation();
  const { entrar } = usarSesion();
  const [datos, setDatos] = useState({ email: '', password: '' });
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [mensaje, mostrarMensaje] = usarMensaje();

  // Si llegó aquí desde una ruta protegida o desde "Crear cuenta", muestra el aviso.
  useEffect(() => {
    if (location.state && location.state.aviso) mostrarMensaje(location.state.aviso, 'info');
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const cambiar = (campo) => (e) => setDatos({ ...datos, [campo]: e.target.value });

  function validar() {
    const nuevos = {
      email: validarCorreo(datos.email),
      password: datos.password === '' ? 'Escribe tu contraseña.' : '',
    };
    setErrores(nuevos);
    return !nuevos.email && !nuevos.password;
  }

  async function enviar(e) {
    e.preventDefault();
    if (!validar()) {
      mostrarMensaje('Revisa los campos marcados en rojo.', 'error');
      return;
    }
    setEnviando(true);
    try {
      const usuario = await entrar(datos.email.trim(), datos.password);
      const destino = (location.state && location.state.desde) || '/';
      navigate(destino, { replace: true, state: { mensaje: `¡Bienvenida, ${usuario.nombres}!` } });
    } catch (error) {
      mostrarMensaje(mensajeDeError(error), 'error');
      setEnviando(false);
    }
  }

  return (
    <>
      <div className="login-wrapper">
        <div className="login-image">
          <img src={imagenLogin} alt="Flores EverBloom" />
        </div>
        <div className="login-form-side">
          <div className="login-brand">
            <span className="brand-name">EverBloom</span>
            <span className="brand-tagline">Flores Eternas</span>
          </div>
          <h1 className="login-title">Iniciar sesión</h1>
          <p className="login-subtitle">Inicia sesión para continuar</p>
          <form className="login-form" noValidate onSubmit={enviar}>
            <CampoFormulario id="email" tipo="email" etiqueta="Escribe tu correo electrónico"
              placeholder="correo@ejemplo.com" valor={datos.email} onCambio={cambiar('email')}
              error={errores.email} autoComplete="username" />
            <CampoFormulario id="password" tipo="password" etiqueta="Escribe tu contraseña"
              placeholder="Tu contraseña" valor={datos.password} onCambio={cambiar('password')}
              error={errores.password} autoComplete="current-password" />
            <button type="submit" className="btn btn-primary" disabled={enviando}>
              {enviando ? 'Entrando…' : 'Acceder'}
            </button>
          </form>
          <div className="login-links">
            <Link to="/recuperar-contrasena">Recuperar contraseña</Link>
            <Link to="/crear-cuenta">Crear cuenta</Link>
            <Link to="/">Volver al catálogo</Link>
          </div>
        </div>
      </div>
      <Mensaje mensaje={mensaje} />
    </>
  );
}

export default Login;
