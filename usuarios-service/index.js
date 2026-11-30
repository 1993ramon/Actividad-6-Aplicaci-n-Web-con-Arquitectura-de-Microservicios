// ===============================================
// Microservicio de Usuarios  -  Puerto 3001
// Se conecta solo a su propia base: usuarios_db
// ===============================================
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());          // permite que el frontend consuma la API
app.use(express.json());  // lee el cuerpo de las peticiones en JSON

// Conexión a PostgreSQL (los valores se pueden cambiar con variables de entorno)
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  port: process.env.DB_PORT || 5432,
  database: 'usuarios_db'
});

// Estado del servicio (lo usa el frontend para mostrar si está en línea)
app.get('/health', (req, res) => res.json({ servicio: 'usuarios', estado: 'OK' }));

// Registrar un usuario
app.post('/usuarios', async (req, res) => {
  const { nombre, cedula, correo } = req.body;
  if (!nombre || !cedula || !correo) {
    return res.status(400).json({ error: 'Nombre, cédula y correo son obligatorios' });
  }
  try {
    const result = await pool.query(
      'INSERT INTO usuarios (nombre, cedula, correo) VALUES ($1, $2, $3) RETURNING *',
      [nombre, cedula, correo]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    // 23505 = valor duplicado (cédula o correo ya registrados)
    if (err.code === '23505') return res.status(409).json({ error: 'La cédula o el correo ya existen' });
    res.status(500).json({ error: err.message });
  }
});

// Consultar todos los usuarios registrados
app.get('/usuarios', async (req, res) => {
  const result = await pool.query('SELECT * FROM usuarios ORDER BY id');
  res.json(result.rows);
});

// Consultar un usuario por id (este endpoint lo usa el servicio de Préstamos)
app.get('/usuarios/:id', async (req, res) => {
  const result = await pool.query('SELECT * FROM usuarios WHERE id = $1', [req.params.id]);
  if (result.rows.length === 0) return res.status(404).json({ error: 'Usuario no encontrado' });
  res.json(result.rows[0]);
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Microservicio de Usuarios en http://localhost:${PORT}`));
