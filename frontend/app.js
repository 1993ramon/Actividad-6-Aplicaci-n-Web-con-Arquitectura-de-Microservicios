// ===============================================
// Frontend: consume las APIs de los 3 microservicios
// ===============================================
const API = {
  usuarios: 'http://localhost:3001',
  libros: 'http://localhost:3002',
  prestamos: 'http://localhost:3003'
};

const $ = (id) => document.getElementById(id);

// Función general para llamar a una API y manejar los errores en un solo lugar
async function api(url, method = 'GET', data) {
  const resp = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: data ? JSON.stringify(data) : undefined
  });
  const json = await resp.json();
  if (!resp.ok) throw new Error(json.error || 'Error en la petición');
  return json;
}

function toast(msg, tipo = 'ok') {
  const t = $('toast');
  t.textContent = msg;
  t.className = `show ${tipo}`;
  setTimeout(() => (t.className = ''), 3000);
}

const fecha = (f) => new Date(f).toLocaleDateString('es-EC', { day: '2-digit', month: 'short', year: 'numeric' });
const vacio = (cols, txt) => `<tr><td colspan="${cols}" class="empty">${txt}</td></tr>`;

// ---------- Pestañas ----------
document.querySelectorAll('.tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab, .panel').forEach((el) => el.classList.remove('active'));
    btn.classList.add('active');
    $(btn.dataset.tab).classList.add('active');
  });
});

// ---------- Estado de los microservicios ----------
async function verificarServicios() {
  for (const nombre of Object.keys(API)) {
    try {
      await api(`${API[nombre]}/health`);
      $(`st-${nombre}`).className = 'chip on';
    } catch {
      $(`st-${nombre}`).className = 'chip off';
    }
  }
}

// ---------- Usuarios ----------
async function cargarUsuarios() {
  const usuarios = await api(`${API.usuarios}/usuarios`);
  $('total-usuarios').textContent = usuarios.length;
  $('tabla-usuarios').innerHTML = usuarios.length
    ? usuarios.map((u) => `<tr><td>${u.id}</td><td>${u.nombre}</td><td>${u.cedula}</td><td>${u.correo}</td></tr>`).join('')
    : vacio(4, 'Aún no hay usuarios registrados');
  // También se llena el selector del formulario de préstamos
  $('sel-usuario').innerHTML = '<option value="">Seleccione…</option>' +
    usuarios.map((u) => `<option value="${u.id}">${u.nombre}</option>`).join('');
}

$('form-usuario').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    await api(`${API.usuarios}/usuarios`, 'POST', Object.fromEntries(new FormData(e.target)));
    e.target.reset();
    toast('Usuario registrado correctamente');
    cargarUsuarios();
  } catch (err) { toast(err.message, 'error'); }
});

// ---------- Libros ----------
async function cargarLibros() {
  const todos = await api(`${API.libros}/libros`);
  const disponibles = await api(`${API.libros}/libros/disponibles`);
  const lista = $('solo-disponibles').checked ? disponibles : todos;

  $('total-disponibles').textContent = disponibles.length;
  $('tabla-libros').innerHTML = lista.length
    ? lista.map((l) => `<tr><td>${l.id}</td><td>${l.titulo}</td><td>${l.autor}</td><td>${l.anio || '-'}</td>
        <td><span class="badge ${l.disponible ? 'ok' : 'no'}">${l.disponible ? 'Disponible' : 'Prestado'}</span></td></tr>`).join('')
    : vacio(5, 'No hay libros para mostrar');
  // En el préstamo solo se ofrecen los libros disponibles
  $('sel-libro').innerHTML = '<option value="">Seleccione…</option>' +
    disponibles.map((l) => `<option value="${l.id}">${l.titulo}</option>`).join('');
}

$('solo-disponibles').addEventListener('change', cargarLibros);

$('form-libro').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    await api(`${API.libros}/libros`, 'POST', Object.fromEntries(new FormData(e.target)));
    e.target.reset();
    toast('Libro registrado correctamente');
    cargarLibros();
  } catch (err) { toast(err.message, 'error'); }
});

// ---------- Préstamos ----------
async function cargarPrestamos() {
  const prestamos = await api(`${API.prestamos}/prestamos`);
  $('total-activos').textContent = prestamos.filter((p) => p.estado === 'ACTIVO').length;
  $('tabla-prestamos').innerHTML = prestamos.length
    ? prestamos.map((p) => `<tr><td>${p.id}</td><td>${p.usuario_nombre}</td><td>${p.libro_titulo}</td>
        <td>${fecha(p.fecha_prestamo)}</td>
        <td><span class="badge ${p.estado === 'ACTIVO' ? 'act' : 'ok'}">${p.estado === 'ACTIVO' ? 'Activo' : 'Devuelto'}</span></td>
        <td>${p.estado === 'ACTIVO' ? `<button class="btn-small" onclick="devolver(${p.id})">Devolver</button>` : ''}</td></tr>`).join('')
    : vacio(6, 'Aún no hay préstamos');
}

$('form-prestamo').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const datos = Object.fromEntries(new FormData(e.target));
    await api(`${API.prestamos}/prestamos`, 'POST', datos);
    e.target.reset();
    toast('Préstamo registrado');
    cargarPrestamos();
    cargarLibros(); // el libro prestado deja de estar disponible
  } catch (err) { toast(err.message, 'error'); }
});

async function devolver(id) {
  try {
    await api(`${API.prestamos}/prestamos/${id}/devolver`, 'PUT');
    toast('Libro devuelto');
    cargarPrestamos();
    cargarLibros();
  } catch (err) { toast(err.message, 'error'); }
}

// ---------- Carga inicial ----------
verificarServicios();
cargarUsuarios().catch(() => {});
cargarLibros().catch(() => {});
cargarPrestamos().catch(() => {});
