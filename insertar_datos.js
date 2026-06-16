const oracledb = require('oracledb');
const dbConfig = require('./js/db');

async function obtenerOCrearMarca(connection, nombre) {
  let result = await connection.execute(
    `SELECT id_marca 
     FROM marcas 
     WHERE UPPER(nombre) = UPPER(:nombre)`,
    { nombre },
    { outFormat: oracledb.OUT_FORMAT_OBJECT }
  );

  if (result.rows.length > 0) {
    return result.rows[0].ID_MARCA;
  }

  result = await connection.execute(
    `SELECT NVL(MAX(id_marca), 0) + 1 AS nuevo_id FROM marcas`,
    [],
    { outFormat: oracledb.OUT_FORMAT_OBJECT }
  );

  const nuevoId = result.rows[0].NUEVO_ID;

  await connection.execute(
    `INSERT INTO marcas (id_marca, nombre, estado)
     VALUES (:id_marca, :nombre, 'A')`,
    { id_marca: nuevoId, nombre }
  );

  return nuevoId;
}

async function obtenerOCrearGenero(connection, descripcion) {
  let result = await connection.execute(
    `SELECT id_genero 
     FROM generos 
     WHERE UPPER(descripcion) = UPPER(:descripcion)`,
    { descripcion },
    { outFormat: oracledb.OUT_FORMAT_OBJECT }
  );

  if (result.rows.length > 0) {
    return result.rows[0].ID_GENERO;
  }

  result = await connection.execute(
    `SELECT NVL(MAX(id_genero), 0) + 1 AS nuevo_id FROM generos`,
    [],
    { outFormat: oracledb.OUT_FORMAT_OBJECT }
  );

  const nuevoId = result.rows[0].NUEVO_ID;

  await connection.execute(
    `INSERT INTO generos (id_genero, descripcion, estado)
     VALUES (:id_genero, :descripcion, 'A')`,
    { id_genero: nuevoId, descripcion }
  );

  return nuevoId;
}

async function obtenerOCrearConcentracion(connection, descripcion) {
  let result = await connection.execute(
    `SELECT id_concentracion 
     FROM concentraciones 
     WHERE UPPER(descripcion) = UPPER(:descripcion)`,
    { descripcion },
    { outFormat: oracledb.OUT_FORMAT_OBJECT }
  );

  if (result.rows.length > 0) {
    return result.rows[0].ID_CONCENTRACION;
  }

  result = await connection.execute(
    `SELECT NVL(MAX(id_concentracion), 0) + 1 AS nuevo_id FROM concentraciones`,
    [],
    { outFormat: oracledb.OUT_FORMAT_OBJECT }
  );

  const nuevoId = result.rows[0].NUEVO_ID;

  await connection.execute(
    `INSERT INTO concentraciones (id_concentracion, descripcion, estado)
     VALUES (:id_concentracion, :descripcion, 'A')`,
    { id_concentracion: nuevoId, descripcion }
  );

  return nuevoId;
}

async function obtenerOCrearCaracteristica(connection, nombre, tipoDato = 'TEXTO') {
  let result = await connection.execute(
    `SELECT id_caracteristica 
     FROM caracteristicas 
     WHERE UPPER(nombre) = UPPER(:nombre)`,
    { nombre },
    { outFormat: oracledb.OUT_FORMAT_OBJECT }
  );

  if (result.rows.length > 0) {
    return result.rows[0].ID_CARACTERISTICA;
  }

  result = await connection.execute(
    `SELECT NVL(MAX(id_caracteristica), 0) + 1 AS nuevo_id FROM caracteristicas`,
    [],
    { outFormat: oracledb.OUT_FORMAT_OBJECT }
  );

  const nuevoId = result.rows[0].NUEVO_ID;

  await connection.execute(
    `INSERT INTO caracteristicas (id_caracteristica, nombre, tipo_dato, estado)
     VALUES (:id_caracteristica, :nombre, :tipo_dato, 'A')`,
    {
      id_caracteristica: nuevoId,
      nombre,
      tipo_dato: tipoDato
    }
  );

  return nuevoId;
}

async function insertarDatos() {
  let connection;

  try {
    connection = await oracledb.getConnection(dbConfig);
    console.log('Conectado a Oracle correctamente.');

    const idMarca = await obtenerOCrearMarca(connection, 'Jean Paul Gaultier');
    const idGenero = await obtenerOCrearGenero(connection, 'Masculino');
    const idConcentracion = await obtenerOCrearConcentracion(connection, 'EDT');

    await obtenerOCrearMarca(connection, 'Carolina Herrera');
    await obtenerOCrearMarca(connection, 'Dior');
    await obtenerOCrearMarca(connection, 'Dolce & Gabbana');
    await obtenerOCrearMarca(connection, 'Paco Rabanne');

    await obtenerOCrearGenero(connection, 'Femenino');
    await obtenerOCrearGenero(connection, 'Unisex');

    await obtenerOCrearConcentracion(connection, 'EDP');
    await obtenerOCrearConcentracion(connection, 'Parfum');
    await obtenerOCrearConcentracion(connection, 'Elixir');

    await obtenerOCrearCaracteristica(connection, 'Familia olfativa');
    await obtenerOCrearCaracteristica(connection, 'Notas de salida');
    await obtenerOCrearCaracteristica(connection, 'Notas de corazón');
    await obtenerOCrearCaracteristica(connection, 'Notas de fondo');
    await obtenerOCrearCaracteristica(connection, 'Temporada recomendada');
    await obtenerOCrearCaracteristica(connection, 'Duración');
    await obtenerOCrearCaracteristica(connection, 'Proyección');

    const result = await connection.execute(
      `SELECT NVL(MAX(id_perfume), 0) + 1 AS nuevo_id FROM perfumes`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    const nuevoIdPerfume = result.rows[0].NUEVO_ID;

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
        id_perfume: nuevoIdPerfume,
        nombre: 'Scandal Him',
        id_marca: idMarca,
        id_genero: idGenero,
        id_concentracion: idConcentracion,
        tamanio_ml: 100,
        precio: 750000,
        stock: 5,
        stock_minimo: 3,
        descripcion: 'Perfume dulce, intenso y juvenil'
      }
    );

    await connection.commit();

    console.log('Datos iniciales insertados correctamente.');
    console.log('ID marca usado:', idMarca);
    console.log('ID género usado:', idGenero);
    console.log('ID concentración usado:', idConcentracion);
    console.log('ID perfume creado:', nuevoIdPerfume);

  } catch (error) {
    console.error('Error al insertar datos:');
    console.error(error.message);
  } finally {
    if (connection) {
      await connection.close();
      console.log('Conexión cerrada.');
    }
  }
}

insertarDatos();