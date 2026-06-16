const oracledb = require('oracledb');
const dbConfig = require('./js/db');

console.log('Configuración leída:', dbConfig);

async function ejecutarSQL(connection, sql, nombre) {
  try {
    await connection.execute(sql);
    console.log(`OK: ${nombre}`);
  } catch (error) {
    if (error.message.includes('ORA-00955')) {
      console.log(`YA EXISTE: ${nombre}`);
    } else {
      console.error(`ERROR EN: ${nombre}`);
      console.error(error.message);
    }
  }
}

async function crearBaseDatos() {
  let connection;

  try {
    connection = await oracledb.getConnection(dbConfig);
    console.log('Conectado a Oracle correctamente.');

    await ejecutarSQL(
      connection,
      `
      CREATE TABLE perfumes (
        id_perfume NUMBER PRIMARY KEY,
        nombre VARCHAR2(100) NOT NULL,
        id_marca NUMBER,
        id_genero NUMBER,
        id_concentracion NUMBER,
        tamanio_ml NUMBER,
        precio NUMBER(12,2),
        stock NUMBER DEFAULT 0,
        stock_minimo NUMBER DEFAULT 3,
        descripcion VARCHAR2(500),
        estado CHAR(1) DEFAULT 'A',
        fecha_registro DATE,
        CONSTRAINT fk_perfume_marca FOREIGN KEY (id_marca) REFERENCES marcas(id_marca),
        CONSTRAINT fk_perfume_genero FOREIGN KEY (id_genero) REFERENCES generos(id_genero),
        CONSTRAINT fk_perfume_concentracion FOREIGN KEY (id_concentracion) REFERENCES concentraciones(id_concentracion)
      )
      `,
      'Tabla PERFUMES'
    );

    await ejecutarSQL(
      connection,
      `
      CREATE SEQUENCE seq_perfumes
      START WITH 1
      INCREMENT BY 1
      `,
      'Secuencia SEQ_PERFUMES'
    );

    await ejecutarSQL(
      connection,
      `
      CREATE TABLE caracteristicas (
        id_caracteristica NUMBER PRIMARY KEY,
        nombre VARCHAR2(100) NOT NULL,
        tipo_dato VARCHAR2(30) DEFAULT 'TEXTO',
        estado CHAR(1) DEFAULT 'A'
      )
      `,
      'Tabla CARACTERISTICAS'
    );

    await ejecutarSQL(
      connection,
      `
      CREATE SEQUENCE seq_caracteristicas
      START WITH 1
      INCREMENT BY 1
      `,
      'Secuencia SEQ_CARACTERISTICAS'
    );

    await ejecutarSQL(
      connection,
      `
      CREATE TABLE perfume_caracteristicas (
        id_perfume_caracteristica NUMBER PRIMARY KEY,
        id_perfume NUMBER NOT NULL,
        id_caracteristica NUMBER NOT NULL,
        valor VARCHAR2(500),
        CONSTRAINT fk_pc_perfume FOREIGN KEY (id_perfume) REFERENCES perfumes(id_perfume),
        CONSTRAINT fk_pc_caracteristica FOREIGN KEY (id_caracteristica) REFERENCES caracteristicas(id_caracteristica)
      )
      `,
      'Tabla PERFUME_CARACTERISTICAS'
    );

    await ejecutarSQL(
      connection,
      `
      CREATE SEQUENCE seq_perfume_caracteristicas
      START WITH 1
      INCREMENT BY 1
      `,
      'Secuencia SEQ_PERFUME_CARACTERISTICAS'
    );

    await ejecutarSQL(
      connection,
      `
      CREATE TABLE movimientos_stock (
        id_movimiento NUMBER PRIMARY KEY,
        id_perfume NUMBER NOT NULL,
        tipo_movimiento VARCHAR2(20) NOT NULL,
        cantidad NUMBER NOT NULL,
        observacion VARCHAR2(300),
        fecha_movimiento DATE,
        CONSTRAINT fk_movimiento_perfume FOREIGN KEY (id_perfume) REFERENCES perfumes(id_perfume)
      )
      `,
      'Tabla MOVIMIENTOS_STOCK'
    );

    await ejecutarSQL(
      connection,
      `
      CREATE SEQUENCE seq_movimientos_stock
      START WITH 1
      INCREMENT BY 1
      `,
      'Secuencia SEQ_MOVIMIENTOS_STOCK'
    );

    await connection.commit();
    console.log('Proceso finalizado correctamente.');

  } catch (error) {
    console.error('Error general al crear la base de datos:');
    console.error(error.message);
  } finally {
    if (connection) {
      await connection.close();
      console.log('Conexión cerrada.');
    }
  }
}

crearBaseDatos();