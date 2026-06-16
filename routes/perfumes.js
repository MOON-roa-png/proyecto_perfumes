const express = require('express');
const oracledb = require('oracledb');
const dbConfig = require('../js/db');

console.log("DB CONFIG EN PERFUMES:", dbConfig);

const router = express.Router();

/* LISTAR PERFUMES */
router.get('/perfumes', async (req, res) => {
  let connection;

  try {
    connection = await oracledb.getConnection(dbConfig);

    const result = await connection.execute(
      `SELECT 
          p.id_perfume,
          p.nombre,
          m.nombre AS marca,
          g.descripcion AS genero,
          c.descripcion AS concentracion,
          p.tamanio_ml,
          p.precio,
          p.stock,
          p.stock_minimo,
          p.descripcion,
          p.estado,
          p.fecha_registro
       FROM perfumes p
       LEFT JOIN marcas m ON p.id_marca = m.id_marca
       LEFT JOIN generos g ON p.id_genero = g.id_genero
       LEFT JOIN concentraciones c ON p.id_concentracion = c.id_concentracion
       WHERE p.estado = 'A'
       ORDER BY p.id_perfume DESC`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.json(result.rows);

  } catch (error) {
    console.error('Error al listar perfumes:', error);
    res.status(500).json({
      mensaje: 'Error al listar perfumes',
      error: error.message
    });
  } finally {
    if (connection) {
      await connection.close();
    }
  }
});

/* CREAR PERFUME */
router.post('/perfumes', async (req, res) => {
  let connection;

  const {
    nombre,
    id_marca,
    id_genero,
    id_concentracion,
    tamanio_ml,
    precio,
    stock,
    stock_minimo,
    descripcion
  } = req.body;

  try {
    connection = await oracledb.getConnection(dbConfig);

    const idResult = await connection.execute(
      `SELECT NVL(MAX(id_perfume), 0) + 1 AS nuevo_id FROM perfumes`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    const nuevoId = idResult.rows[0].NUEVO_ID;

    await connection.execute(
      `INSERT INTO perfumes (
          id_perfume,
          nombre,
          id_marca,
          id_genero,
          id_concentracion,
          tamanio_ml,
          precio,
          stock,
          stock_minimo,
          descripcion,
          fecha_registro
       ) VALUES (
          :id_perfume,
          :nombre,
          :id_marca,
          :id_genero,
          :id_concentracion,
          :tamanio_ml,
          :precio,
          :stock,
          :stock_minimo,
          :descripcion,
          SYSDATE
       )`,
      {
        id_perfume: nuevoId,
        nombre,
        id_marca,
        id_genero,
        id_concentracion,
        tamanio_ml,
        precio,
        stock,
        stock_minimo,
        descripcion
      },
      { autoCommit: true }
    );

    res.json({
      mensaje: 'Perfume registrado correctamente',
      id_perfume: nuevoId
    });

  } catch (error) {
    console.error('Error al insertar perfume:', error);
    res.status(500).json({
      mensaje: 'Error al insertar perfume',
      error: error.message
    });
  } finally {
    if (connection) {
      await connection.close();
    }
  }
});

/* ACTUALIZAR PERFUME */
router.put('/perfumes/:id', async (req, res) => {
  let connection;

  const id_perfume = req.params.id;

  const {
    nombre,
    id_marca,
    id_genero,
    id_concentracion,
    tamanio_ml,
    precio,
    stock,
    stock_minimo,
    descripcion
  } = req.body;

  try {
    connection = await oracledb.getConnection(dbConfig);

    const result = await connection.execute(
      `UPDATE perfumes
       SET nombre = :nombre,
           id_marca = :id_marca,
           id_genero = :id_genero,
           id_concentracion = :id_concentracion,
           tamanio_ml = :tamanio_ml,
           precio = :precio,
           stock = :stock,
           stock_minimo = :stock_minimo,
           descripcion = :descripcion
       WHERE id_perfume = :id_perfume`,
      {
        nombre,
        id_marca,
        id_genero,
        id_concentracion,
        tamanio_ml,
        precio,
        stock,
        stock_minimo,
        descripcion,
        id_perfume
      },
      { autoCommit: true }
    );

    if (result.rowsAffected === 0) {
      return res.status(404).json({
        mensaje: 'No se encontró el perfume'
      });
    }

    res.json({
      mensaje: 'Perfume actualizado correctamente'
    });

  } catch (error) {
    console.error('Error al actualizar perfume:', error);
    res.status(500).json({
      mensaje: 'Error al actualizar perfume',
      error: error.message
    });
  } finally {
    if (connection) {
      await connection.close();
    }
  }
});

/* ELIMINAR PERFUME: BAJA LÓGICA */
router.delete('/perfumes/:id', async (req, res) => {
  let connection;

  const id_perfume = req.params.id;

  try {
    connection = await oracledb.getConnection(dbConfig);

    const result = await connection.execute(
      `UPDATE perfumes
       SET estado = 'I'
       WHERE id_perfume = :id_perfume`,
      { id_perfume },
      { autoCommit: true }
    );

    if (result.rowsAffected === 0) {
      return res.status(404).json({
        mensaje: 'No se encontró el perfume'
      });
    }

    res.json({
      mensaje: 'Perfume eliminado correctamente'
    });

  } catch (error) {
    console.error('Error al eliminar perfume:', error);
    res.status(500).json({
      mensaje: 'Error al eliminar perfume',
      error: error.message
    });
  } finally {
    if (connection) {
      await connection.close();
    }
  }
});

module.exports = router;