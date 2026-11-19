// Pantalla Crear cuenta. GA8: el registro se guarda en MySQL con la API (/api/auth/registro).
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import CampoFormulario from '../components/CampoFormulario.jsx';
import Mensaje from '../components/Mensaje.jsx';
import usarClaseCuerpo from '../utils/usarClaseCuerpo.js';
import usarMensaje from '../utils/usarMensaje.js';
import {
  validarObligatorio, validarCorreo, validarTelefono, validarClave, validarIgual,
} from '../utils/validaciones.js';
import { registrar } from '../services/authService.js';
import { mensajeDeError } from '../services/api.js';
import imagenRegistro from '../assets/img/flores-crear-cuenta.jpg';

const VACIO = { nombre: '', apellido: '', email: '', telefono: '', password: '', confirm: '' };

function CrearCuenta() {
  usarClaseCuerpo('pg-registro');
  const navigate = useNavigate();
  const [datos, setDatos] = useState(VACIO);
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [mensaje, mostrarMensaje] = usarMensaje();

  const cambiar = (campo) => (e) => setDatos({ ...datos, [campo]: e.target.value });

  function validar() {
    const nuevos = {
      nombre: validarObligatorio(datos.nombre, 'tu nombre'),
      apellido: validarObligatorio(datos.apellido, 'tu apellido'),
      email: validarCorreo(datos.email),
      telefono: validarTelefono(datos.telefono, false),
      password: validarClave(datos.password),
      confirm: validarIgual(datos.confirm, datos.password),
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
    setEnviando(true);
    try {
      await registrar({
        nombres: datos.nombre.trim(),
        apellidos: datos.apellido.trim(),
        correo: datos.email.trim(),
        contrasena: datos.password,
        telefono: datos.telefono.trim(),
      });
      navigate('/login', { state: { aviso: 'Cuenta creada correctamente. Ahora inicia sesión.' } });
    } catch (error) {
      // Por ejemplo 409: "Ya existe un usuario registrado con ese correo."
      mostrarMensaje(mensajeDeError(error), 'error');
      setEnviando(false);
    }
  }

  return (
    <>
      <div className="register-wrapper">
        <div className="register-image">
          <img src={imagenRegistro} alt="Flores EverBloom" />
        </div>
        <div className="register-panel">
          <div className="register-box">
            <h1 className="register-title">Crear cuenta</h1>
            <form noValidate onSubmit={enviar}>
              <div className="name-row">
                <CampoFormulario id="nombre" etiqueta="Nombre *" placeholder="Tu nombre"
                  valor={datos.nombre} onCambio={cambiar('nombre')} error={errores.nombre} />
                <CampoFormulario id="apellido" etiqueta="Apellido *" placeholder="Tu apellido"
                  valor={datos.apellido} onCambio={cambiar('apellido')} error={errores.apellido} />
              </div>
              <CampoFormulario id="email" tipo="email" etiqueta="Correo electrónico *"
                placeholder="correo@ejemplo.com" valor={datos.email} onCambio={cambiar('email')}
                error={errores.email} />
              <CampoFormulario id="telefono" tipo="tel" etiqueta="Teléfono (opcional)"
                placeholder="Ej: 3001234567" valor={datos.telefono} onCambio={cambiar('telefono')}
                error={errores.telefono} />
              <CampoFormulario id="password" tipo="password" etiqueta="Contraseña *"
                placeholder="Mínimo 6 caracteres" autoComplete="new-password"
                valor={datos.password} onCambio={cambiar('password')} error={errores.password} />
              <CampoFormulario id="confirm" tipo="password" etiqueta="Confirmar contraseña *"
                placeholder="Repite la contraseña" valor={datos.confirm}
                onCambio={cambiar('confirm')} error={errores.confirm} />
              <button type="submit" className="btn btn-primary" disabled={enviando}>
                {enviando ? 'Registrando…' : 'Registrarse'}
              </button>
            </form>
            <p className="register-back">
              ¿Ya tienes cuenta? <Link to="/login">Iniciar sesión</Link>
            </p>
          </div>
        </div>
      </div>
      <Mensaje mensaje={mensaje} />
    </>
  );
}

export default CrearCuenta;
