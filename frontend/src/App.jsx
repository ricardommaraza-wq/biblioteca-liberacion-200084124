
import { useState, useEffect } from 'react';

import Navbar from './components/Navbar';
import LoginForm from './components/LoginForm';
import LibroForm from './components/LibroForm';
import LibroList from './components/LibroList';

import {
  getLibros,
  crearLibro,
  actualizarLibro,
  eliminarLibro
} from './services/api';

function App() {
  const [token, setToken] = useState(
    () => localStorage.getItem('token') || ''
  );

  const [usuario, setUsuario] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('usuario')) || null;
    } catch {
      return null;
    }
  });

  const [libros, setLibros] = useState([]);
  const [libroEditando, setLibroEditando] = useState(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  // CARGAR LIBROS
  const cargarLibros = async (jwtToken) => {
    if (!jwtToken) return;

    setCargando(true);
    setError('');

    try {
      const data = await getLibros(jwtToken);

      if (data.ok) {
        setLibros(data.libros || []);
      } else {
        setError(data.mensaje || 'Error al obtener libros');
      }
    } catch (err) {
      setError('No se pudo conectar con el servidor.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    if (token && usuario) {
      cargarLibros(token);
    }
  }, [token, usuario]);

  // INICIAR SESIÓN
  const handleLoginSuccess = (data) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem('usuario', JSON.stringify(data.usuario));

    setToken(data.token);
    setUsuario(data.usuario);
    setError('');
  };

  // CERRAR SESIÓN
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');

    setToken('');
    setUsuario(null);
    setLibros([]);
    setLibroEditando(null);
    setError('');
  };

  // GUARDAR O EDITAR LIBRO
  const handleGuardarLibro = async (datosLibro) => {
    setError('');

    try {
      let data;

      if (libroEditando) {
        data = await actualizarLibro(
          libroEditando.id,
          datosLibro,
          token
        );
      } else {
        data = await crearLibro(datosLibro, token);
      }

      if (data.ok) {
        setLibroEditando(null);
        await cargarLibros(token);
      } else {
        setError(data.mensaje || 'No se pudo guardar el libro');
      }
    } catch (err) {
      setError('Error al guardar el libro.');
    }
  };

  // ELIMINAR LIBRO
  const handleEliminarLibro = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este libro?')) {
      return;
    }

    setError('');

    try {
      const data = await eliminarLibro(id, token);

      if (data.ok) {
        await cargarLibros(token);
      } else {
        setError(data.mensaje || 'No se pudo eliminar el libro');
      }
    } catch (err) {
      setError('Error al eliminar el libro.');
    }
  };

  return (
    <div>
      <Navbar
        usuario={usuario}
        onLogout={handleLogout}
      />

      {!token || !usuario ? (
        <LoginForm onLoginSuccess={handleLoginSuccess} />
      ) : (
        <main className="container">

          {error && (
            <div className="alerta-error">
              {error}
            </div>
          )}

          {usuario.rol === 'lector' && (
            <div className="aviso-lector">
              Modo lectura: solo puedes consultar el catálogo.
            </div>
          )}

          {usuario.rol === 'admin' && (
            <LibroForm
              onGuardar={handleGuardarLibro}
              libroEditando={libroEditando}
              onCancelarEdicion={() => setLibroEditando(null)}
            />
          )}

          <h2>Catálogo de libros</h2>

          {cargando ? (
            <p>Cargando libros...</p>
          ) : (
            <LibroList
              libros={libros}
              rol={usuario.rol}
              onEditar={(libro) => setLibroEditando(libro)}
              onEliminar={handleEliminarLibro}
            />
          )}

        </main>
      )}
    </div>
  );
}

export default App;
