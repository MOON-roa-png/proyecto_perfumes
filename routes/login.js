const express = require('express');
const oracledb = require('oracledb');
const dbConfig = require('../js/db');

const router = express.Router();

router.post('/login', async (req, res) => {
  let connection;

  const { usuario, password } = req.body;

  try {
    connection = await oracledb.getConnection(dbConfig);

    const result = await connection.execute(
      `SELECT id_usuario, nombre, apellido, usuario, rol
       FROM usuarios
       WHERE usuario = :usuario
       AND password = :password
       AND estado = 'A'`,
      { usuario, password },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ mensaje: 'Usuario o contraseña incorrectos' });
    }

    res.json({
      mensaje: 'Login correcto',
      usuario: result.rows[0]
    });

  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ mensaje: 'Error en login', error: error.message });
  } finally {
    if (connection) {
      await connection.close();
    }
  }
});

module.exports = router;