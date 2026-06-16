const API_URL = 'http://localhost:3000/api';

let datosPerfumes = [];
let datosBajoStock = [];

/* =========================
   LOGIN
========================= */
async function login() {
  const usuario = document.getElementById('usuario').value;
  const password = document.getElementById('password').value;
  const mensaje = document.getElementById('mensaje');

  try {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, password })
    });

    const data = await response.json();

    if (!response.ok) {
      mensaje.textContent = data.mensaje || 'Usuario o contraseña incorrectos';
      return;
    }

    localStorage.setItem('usuario', JSON.stringify(data.usuario));
    window.location.href = 'menu.html';

  } catch (error) {
    mensaje.textContent = 'Error al conectar con el servidor';
    console.error(error);
  }
}

/* =========================
   LISTAR PERFUMES
========================= */
async function listarPerfumes() {
  const tabla = document.getElementById('tablaPerfumes');

  try {
    const response = await fetch(`${API_URL}/perfumes`);
    const perfumes = await response.json();

    datosPerfumes = perfumes;

    pintarTablaPerfumes(perfumes);

  } catch (error) {
    console.error('Error al listar perfumes:', error);

    if (tabla) {
      tabla.innerHTML = `
        <tr>
          <td colspan="10">Error al cargar perfumes</td>
        </tr>
      `;
    }
  }
}

function pintarTablaPerfumes(perfumes) {
  const tabla = document.getElementById('tablaPerfumes');

  if (!tabla) return;

  tabla.innerHTML = '';

  if (!perfumes || perfumes.length === 0) {
    tabla.innerHTML = `
      <tr>
        <td colspan="10">No hay perfumes registrados</td>
      </tr>
    `;
    return;
  }

  perfumes.forEach(perfume => {
    tabla.innerHTML += `
      <tr>
        <td>${perfume.ID_PERFUME}</td>
        <td>${perfume.NOMBRE}</td>
        <td>${perfume.MARCA || ''}</td>
        <td>${perfume.GENERO || ''}</td>
        <td>${perfume.CONCENTRACION || ''}</td>
        <td>${perfume.TAMANIO_ML || ''}</td>
        <td>${perfume.PRECIO || ''}</td>
        <td>${perfume.STOCK || ''}</td>
        <td>${perfume.STOCK_MINIMO || ''}</td>
        <td>${perfume.DESCRIPCION || ''}</td>
      </tr>
    `;
  });
}

function filtrarPerfumes() {
  const inputBuscar = document.getElementById('buscarPerfume');

  if (!inputBuscar) return;

  const texto = inputBuscar.value.toLowerCase();

  const filtrados = datosPerfumes.filter(perfume =>
    perfume.NOMBRE.toLowerCase().includes(texto) ||
    (perfume.MARCA || '').toLowerCase().includes(texto) ||
    (perfume.GENERO || '').toLowerCase().includes(texto) ||
    (perfume.CONCENTRACION || '').toLowerCase().includes(texto)
  );

  pintarTablaPerfumes(filtrados);
}

/* =========================
   CREAR PERFUME
========================= */
async function crearPerfume() {
  const mensaje = document.getElementById('mensaje');

  const perfume = {
    nombre: document.getElementById('nombre').value,
    id_marca: Number(document.getElementById('id_marca').value),
    id_genero: Number(document.getElementById('id_genero').value),
    id_concentracion: Number(document.getElementById('id_concentracion').value),
    tamanio_ml: Number(document.getElementById('tamanio_ml').value),
    precio: Number(document.getElementById('precio').value),
    stock: Number(document.getElementById('stock').value),
    stock_minimo: Number(document.getElementById('stock_minimo').value),
    descripcion: document.getElementById('descripcion').value
  };

  if (!perfume.nombre || !perfume.id_marca || !perfume.id_genero || !perfume.id_concentracion) {
    mensaje.textContent = 'Debe completar nombre, marca, género y concentración.';
    return;
  }

  try {
    const response = await fetch(`${API_URL}/perfumes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(perfume)
    });

    const data = await response.json();

    if (!response.ok) {
      mensaje.textContent = data.mensaje || 'Error al registrar perfume.';
      return;
    }

    mensaje.textContent = data.mensaje || 'Perfume registrado correctamente.';

    document.getElementById('nombre').value = '';
    document.getElementById('id_marca').value = '';
    document.getElementById('id_genero').value = '';
    document.getElementById('id_concentracion').value = '';
    document.getElementById('tamanio_ml').value = '';
    document.getElementById('precio').value = '';
    document.getElementById('stock').value = '';
    document.getElementById('stock_minimo').value = '3';
    document.getElementById('descripcion').value = '';

  } catch (error) {
    console.error('Error al crear perfume:', error);
    mensaje.textContent = 'Error al conectar con el servidor.';
  }
}

/* =========================
   ACTUALIZAR PERFUME
========================= */
async function actualizarPerfume() {
  const mensaje = document.getElementById('mensaje');
  const id_perfume = document.getElementById('id_perfume').value;

  const perfume = {
    nombre: document.getElementById('nombre').value,
    id_marca: Number(document.getElementById('id_marca').value),
    id_genero: Number(document.getElementById('id_genero').value),
    id_concentracion: Number(document.getElementById('id_concentracion').value),
    tamanio_ml: Number(document.getElementById('tamanio_ml').value),
    precio: Number(document.getElementById('precio').value),
    stock: Number(document.getElementById('stock').value),
    stock_minimo: Number(document.getElementById('stock_minimo').value),
    descripcion: document.getElementById('descripcion').value
  };

  if (!id_perfume) {
    mensaje.textContent = 'Debe ingresar el ID del perfume.';
    return;
  }

  if (!perfume.nombre || !perfume.id_marca || !perfume.id_genero || !perfume.id_concentracion) {
    mensaje.textContent = 'Debe completar nombre, marca, género y concentración.';
    return;
  }

  try {
    const response = await fetch(`${API_URL}/perfumes/${id_perfume}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(perfume)
    });

    const data = await response.json();

    if (!response.ok) {
      mensaje.textContent = data.mensaje || 'Error al actualizar perfume.';
      return;
    }

    mensaje.textContent = data.mensaje || 'Perfume actualizado correctamente.';

  } catch (error) {
    console.error('Error al actualizar perfume:', error);
    mensaje.textContent = 'Error al conectar con el servidor.';
  }
}

/* =========================
   ELIMINAR PERFUME
========================= */
async function eliminarPerfume() {
  const mensaje = document.getElementById('mensaje');
  const id_perfume = document.getElementById('id_perfume').value;

  if (!id_perfume) {
    mensaje.textContent = 'Debe ingresar el ID del perfume.';
    return;
  }

  const confirmar = confirm('¿Seguro que desea eliminar este perfume?');

  if (!confirmar) {
    return;
  }

  try {
    const response = await fetch(`${API_URL}/perfumes/${id_perfume}`, {
      method: 'DELETE'
    });

    const data = await response.json();

    if (!response.ok) {
      mensaje.textContent = data.mensaje || 'Error al eliminar perfume.';
      return;
    }

    mensaje.textContent = data.mensaje || 'Perfume eliminado correctamente.';

  } catch (error) {
    console.error('Error al eliminar perfume:', error);
    mensaje.textContent = 'Error al conectar con el servidor.';
  }
}

/* =========================
   DASHBOARD
========================= */
async function cargarResumenDashboard() {
  try {
    const response = await fetch(`${API_URL}/reportes/resumen`);
    const data = await response.json();

    document.getElementById('dashTotalPerfumes').textContent = data.totalPerfumes;
    document.getElementById('dashBajoStock').textContent = data.bajoStock;
    document.getElementById('dashValorInventario').textContent = data.valorInventario;

    const perfumesResponse = await fetch(`${API_URL}/perfumes`);
    const perfumes = await perfumesResponse.json();

    const marcas = new Set(perfumes.map(p => p.MARCA).filter(Boolean));
    document.getElementById('dashTotalMarcas').textContent = marcas.size;

  } catch (error) {
    console.error('Error al cargar dashboard:', error);
  }
}

/* =========================
   REPORTES
========================= */
async function cargarReportes() {
  await cargarResumenReporte();
  await cargarBajoStock();
  await cargarGraficoMarcas();
}

async function cargarResumenReporte() {
  try {
    const response = await fetch(`${API_URL}/reportes/resumen`);
    const data = await response.json();

    document.getElementById('totalPerfumes').textContent = data.totalPerfumes;
    document.getElementById('bajoStock').textContent = data.bajoStock;
    document.getElementById('valorInventario').textContent = data.valorInventario;

  } catch (error) {
    console.error('Error al cargar resumen:', error);
  }
}

async function cargarBajoStock() {
  const tabla = document.getElementById('tablaBajoStock');

  try {
    const response = await fetch(`${API_URL}/reportes/bajo-stock`);
    datosBajoStock = await response.json();

    pintarTablaBajoStock(datosBajoStock);

  } catch (error) {
    console.error('Error al cargar bajo stock:', error);

    if (tabla) {
      tabla.innerHTML = '<tr><td colspan="5">Error al cargar datos</td></tr>';
    }
  }
}

function pintarTablaBajoStock(datos) {
  const tabla = document.getElementById('tablaBajoStock');

  if (!tabla) return;

  tabla.innerHTML = '';

  if (!datos || datos.length === 0) {
    tabla.innerHTML = `
      <tr>
        <td colspan="5">No hay perfumes con bajo stock</td>
      </tr>
    `;
    return;
  }

  datos.forEach(item => {
    tabla.innerHTML += `
      <tr>
        <td>${item.ID_PERFUME}</td>
        <td>${item.NOMBRE}</td>
        <td>${item.MARCA || ''}</td>
        <td>${item.STOCK}</td>
        <td>${item.STOCK_MINIMO}</td>
      </tr>
    `;
  });
}

function filtrarTablaBajoStock() {
  const inputBuscar = document.getElementById('buscarBajoStock');

  if (!inputBuscar) return;

  const texto = inputBuscar.value.toLowerCase();

  const filtrados = datosBajoStock.filter(item =>
    item.NOMBRE.toLowerCase().includes(texto) ||
    (item.MARCA || '').toLowerCase().includes(texto)
  );

  pintarTablaBajoStock(filtrados);
}

async function cargarGraficoMarcas() {
  try {
    const response = await fetch(`${API_URL}/reportes/por-marca`);
    const data = await response.json();

    const labels = data.map(item => item.MARCA);
    const valores = data.map(item => item.CANTIDAD);

    const canvas = document.getElementById('graficoMarcas');

    if (!canvas) return;

    new Chart(canvas, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Cantidad de perfumes por marca',
          data: valores
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            display: true
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              precision: 0
            }
          }
        }
      }
    });

  } catch (error) {
    console.error('Error al cargar gráfico:', error);
  }
}