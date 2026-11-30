// ===============================================
// Microservicio de Libros  -  Puerto 3002
// Se conecta solo a su propia base: libros_db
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
  database: 'libros_db'
});

app.get('/health', (req, res) => res.json({ servicio: 'libros', estado: 'OK' }));

// Registrar un libro (todo libro nuevo queda disponible)
app.post('/libros', async (req, res) => {
  const { titulo, autor, anio } = req.body;
  if (!titulo || !autor) {
    return res.status(400).json({ error: 'Título y autor son obligatorios' });
  }
  try {
    const result = await pool.query(
      'INSERT INTO libros (titulo, autor, anio) VALUES ($1, $2, $3) RETURNING *',
      [titulo, autor, anio || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Consultar todos los libros
app.get('/libros', async (req, res) => {
  const result = await pool.query('SELECT * FROM libros ORDER BY id');
  res.json(result.rows);
});

// Consultar solo los libros disponibles
app.get('/libros/disponibles', async (req, res) => {
  const result = await pool.query('SELECT * FROM libros WHERE disponible = TRUE ORDER BY id');
  res.json(result.rows);
});

// Consultar un libro por id (lo usa Préstamos para validar disponibilidad)
app.get('/libros/:id', async (req, res) => {
  const result = await pool.query('SELECT * FROM libros WHERE id = $1', [req.params.id]);
  if (result.rows.length === 0) return res.status(404).json({ error: 'Libro no encontrado' });
  res.json(result.rows[0]);
});

// Cambiar la disponibilidad (Préstamos lo llama al prestar o devolver un libro)
app.put('/libros/:id/disponibilidad', async (req, res) => {
  const result = await pool.query(
    'UPDATE libros SET disponible = $1 WHERE id = $2 RETURNING *',
    [req.body.disponible, req.params.id]
  );
  if (result.rows.length === 0) return res.status(404).json({ error: 'Libro no encontrado' });
  res.json(result.rows[0]);
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => console.log(`Microservicio de Libros en http://localhost:${PORT}`));
