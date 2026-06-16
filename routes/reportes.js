const express = require('express');
const oracledb = require('oracledb');
const dbConfig = require('../js/db');

const router = express.Router();

router.get('/reportes/resumen', async (req, res) => {
  let connection;

  try {
    connection = await oracledb.getConnection(dbConfig);

    const totalPerfumes = await connection.execute(
      `SELECT COUNT(*) AS total FROM perfumes WHERE estado = 'A'`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    const bajoStock = await connection.execute(
      `SELECT COUNT(*) AS total 
       FROM perfumes 
       WHERE estado = 'A' 
       AND stock <= stock_minimo`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    const valorInventario = await connection.execute(
      `SELECT NVL(SUM(precio * stock), 0) AS total 
       FROM perfumes 
       WHERE estado = 'A'`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.json({
      totalPerfumes: totalPerfumes.rows[0].TOTAL,
      bajoStock: bajoStock.rows[0].TOTAL,
      valorInventario: valorInventario.rows[0].TOTAL
    });

  } catch (error) {
    res.status(500).json({
      mensaje: 'Error al generar resumen',
      error: error.message
    });
  } finally {
    if (connection) {
      await connection.close();
    }
  }
});

router.get('/reportes/bajo-stock', async (req, res) => {
  let connection;

  try {
    connection = await oracledb.getConnection(dbConfig);

    const result = await connection.execute(
      `SELECT 
          p.id_perfume,
          p.nombre,
          m.nombre AS marca,
          p.stock,
          p.stock_minimo
       FROM perfumes p
       LEFT JOIN marcas m ON p.id_marca = m.id_marca
       WHERE p.estado = 'A'
       AND p.stock <= p.stock_minimo
       ORDER BY p.stock ASC`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.json(result.rows);

  } catch (error) {
    res.status(500).json({
      mensaje: 'Error reporte bajo stock',
      error: error.message
    });
  } finally {
    if (connection) {
      await connection.close();
    }
  }
});

router.get('/reportes/por-marca', async (req, res) => {
  let connection;

  try {
    connection = await oracledb.getConnection(dbConfig);

    const result = await connection.execute(
      `SELECT 
          NVL(m.nombre, 'Sin marca') AS marca,
          COUNT(p.id_perfume) AS cantidad
       FROM perfumes p
       LEFT JOIN marcas m ON p.id_marca = m.id_marca
       WHERE p.estado = 'A'
       GROUP BY m.nombre
       ORDER BY cantidad DESC`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.json(result.rows);

  } catch (error) {
    res.status(500).json({
      mensaje: 'Error reporte por marca',
      error: error.message
    });
  } finally {
    if (connection) {
      await connection.close();
    }
  }
});

module.exports = router;