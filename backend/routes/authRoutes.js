
const express = require('express');
const jwt = require('jsonwebtoken');
const { leerDB } = require('../utils/dbJson');
const { JWT_SECRET } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/login', (req, res) => {
  try {
    const { correo, password } = req.body;

    if (!correo || !password) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Ingresa tu correo y contraseña'
      });
    }

    const db = leerDB();

    const usuario = db.usuarios.find(
      u => u.correo.toLowerCase() === correo.toLowerCase()
        && u.password === password
    );

    if (!usuario) {
      return res.status(401).json({
        ok: false,
        mensaje: 'Correo o contraseña incorrectos'
      });
    }

    const payload = {
      id: usuario.id,
      nombre: usuario.nombre,
      correo: usuario.correo,
      rol: usuario.rol
    };

    const token = jwt.sign(payload, JWT_SECRET, {
      expiresIn: '8h'
    });

    return res.json({
      ok: true,
      mensaje: 'Inicio de sesión exitoso',
      token,
      usuario: payload
    });

  } catch (error) {
    return res.status(500).json({
      ok: false,
      mensaje: 'Error al iniciar sesión'
    });
  }
});

module.exports = router;
