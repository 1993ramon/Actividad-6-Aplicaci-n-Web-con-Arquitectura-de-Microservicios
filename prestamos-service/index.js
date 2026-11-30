// ===============================================
// Microservicio de Préstamos  -  Puerto 3003
// Usa su propia base (prestamos_db) y se comunica
// con Usuarios y Libros a través de sus APIs REST.
// ===============================================
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  port: process.env.DB_PORT || 5432,
  database: 'prestamos_db'
});

// Direcciones de los otros microservicios
const USUARIOS_URL = process.env.USUARIOS_URL || 'http://localhost:3001';
const LIBROS_URL = process.env.LIBROS_URL || 'http://localhost:3002';

app.get('/health', (req, res) => res.json({ servicio: 'prestamos', estado: 'OK' }));

// Registrar un préstamo
app.post('/prestamos', async (req, res) => {
  const { usuario_id, libro_id } = req.body;
  if (!usuario_id || !libro_id) {
    return res.status(400).json({ error: 'Debe indicar el usuario y el libro' });
  }
  try {
    // 1) Validar contra el microservicio de Usuarios que el usuario exista
    const respUsuario = await fetch(`${USUARIOS_URL}/usuarios/${usuario_id}`);
    if (!respUsuario.ok) return res.status(404).json({ error: 'El usuario no existe' });
    const usuario = await respUsuario.json();

    // 2) Validar contra el microservicio de Libros que el libro exista y esté disponible
    const respLibro = await fetch(`${LIBROS_URL}/libros/${libro_id}`);
    if (!respLibro.ok) return res.status(404).json({ error: 'El libro no existe' });
    const libro = await respLibro.json();
    if (!libro.disponible) return res.status(409).json({ error: 'El libro no está disponible' });

    // 3) Si todo es válido, se guarda el préstamo en la base propia
    const result = await pool.query(
      `INSERT INTO prestamos (usuario_id, usuario_nombre, libro_id, libro_titulo)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [usuario.id, usuario.nombre, libro.id, libro.titulo]
    );

    // 4) Se avisa al microservicio de Libros que el libro ya no está disponible
    await fetch(`${LIBROS_URL}/libros/${libro_id}/disponibilidad`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ disponible: false })
    });

    res.status(201).json(result.rows[0]);
  } catch (err) {
    // Si otro microservicio está apagado, fetch lanza un error de conexión
    res.status(503).json({ error: 'No se pudo comunicar con otro microservicio' });
  }
});

// Consultar el historial de préstamos
app.get('/prestamos', async (req, res) => {
  const result = await pool.query('SELECT * FROM prestamos ORDER BY id DESC');
  res.json(result.rows);
});

// Registrar la devolución: el libro vuelve a quedar disponible
app.put('/prestamos/:id/devolver', async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE prestamos SET estado = 'DEVUELTO', fecha_devolucion = NOW()
       WHERE id = $1 AND estado = 'ACTIVO' RETURNING *`,
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Préstamo no encontrado o ya devuelto' });

    await fetch(`${LIBROS_URL}/libros/${result.rows[0].libro_id}/disponibilidad`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ disponible: true })
    });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(503).json({ error: 'No se pudo comunicar con el microservicio de Libros' });
  }
});

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => console.log(`Microservicio de Préstamos en http://localhost:${PORT}`));
