
const express = require('express');
const { leerDB, guardarDB } = require('../utils/dbJson');
const {
  verificarToken,
  soloAdmin
} = require('../middlewares/authMiddleware');

const router = express.Router();

// LISTAR LIBROS
router.get('/', verificarToken, (req, res) => {
  try {
    const db = leerDB();

    res.json({
      ok: true,
      libros: db.libros
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      mensaje: 'Error al listar libros'
    });
  }
});

// REGISTRAR LIBRO
router.post('/', verificarToken, soloAdmin, (req, res) => {
  try {
    const { titulo, autor, categoria, disponible } = req.body;

    if (!titulo || !autor || !categoria) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Completa todos los campos'
      });
    }

    const db = leerDB();

    const nuevoLibro = {
      id: db.libros.length
        ? Math.max(...db.libros.map(l => Number(l.id))) + 1
        : 1,
      titulo,
      autor,
      categoria,
      disponible: disponible !== undefined ? disponible : true
    };

    db.libros.push(nuevoLibro);
    guardarDB(db);

    res.status(201).json({
      ok: true,
      mensaje: 'Libro registrado correctamente',
      libro: nuevoLibro
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      mensaje: 'Error al registrar libro'
    });
  }
});

// EDITAR LIBRO
router.put('/:id', verificarToken, soloAdmin, (req, res) => {
  try {
    const db = leerDB();
    const id = Number(req.params.id);

    const indice = db.libros.findIndex(
      libro => Number(libro.id) === id
    );

    if (indice === -1) {
      return res.status(404).json({
        ok: false,
        mensaje: 'Libro no encontrado'
      });
    }

    const { titulo, autor, categoria, disponible } = req.body;

    db.libros[indice] = {
      ...db.libros[indice],
      ...(titulo !== undefined && { titulo }),
      ...(autor !== undefined && { autor }),
      ...(categoria !== undefined && { categoria }),
      ...(disponible !== undefined && { disponible })
    };

    guardarDB(db);

    res.json({
      ok: true,
      mensaje: 'Libro actualizado correctamente',
      libro: db.libros[indice]
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      mensaje: 'Error al editar libro'
    });
  }
});

// ELIMINAR LIBRO
router.delete('/:id', verificarToken, soloAdmin, (req, res) => {
  try {
    const db = leerDB();
    const id = Number(req.params.id);

    const indice = db.libros.findIndex(
      libro => Number(libro.id) === id
    );

    if (indice === -1) {
      return res.status(404).json({
        ok: false,
        mensaje: 'Libro no encontrado'
      });
    }

    db.libros.splice(indice, 1);
    guardarDB(db);

    res.json({
      ok: true,
      mensaje: 'Libro eliminado correctamente'
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      mensaje: 'Error al eliminar libro'
    });
  }
});

module.exports = router;
