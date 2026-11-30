-- =====================================================
-- Script de base de datos - Biblioteca con Microservicios
-- Cada microservicio tiene su PROPIA base de datos en PostgreSQL.
-- Ejecutar con: psql -U postgres -f database/script.sql
-- =====================================================

CREATE DATABASE usuarios_db;
CREATE DATABASE libros_db;
CREATE DATABASE prestamos_db;

-- ---------- Base del microservicio de Usuarios ----------
\c usuarios_db
CREATE TABLE IF NOT EXISTS usuarios (
    id             SERIAL PRIMARY KEY,
    nombre         VARCHAR(100) NOT NULL,
    cedula         VARCHAR(10)  NOT NULL UNIQUE,
    correo         VARCHAR(120) NOT NULL UNIQUE,
    fecha_registro TIMESTAMPTZ DEFAULT NOW()
);

-- ---------- Base del microservicio de Libros ----------
\c libros_db
CREATE TABLE IF NOT EXISTS libros (
    id         SERIAL PRIMARY KEY,
    titulo     VARCHAR(150) NOT NULL,
    autor      VARCHAR(100) NOT NULL,
    anio       INTEGER,
    disponible BOOLEAN DEFAULT TRUE   -- TRUE = se puede prestar
);

-- ---------- Base del microservicio de Préstamos ----------
\c prestamos_db
-- usuario_id y libro_id NO son llaves foráneas: los datos viven en otras
-- bases, por eso la validación se hace llamando a las APIs de esos servicios.
CREATE TABLE IF NOT EXISTS prestamos (
    id               SERIAL PRIMARY KEY,
    usuario_id       INTEGER NOT NULL,
    usuario_nombre   VARCHAR(100),
    libro_id         INTEGER NOT NULL,
    libro_titulo     VARCHAR(150),
    fecha_prestamo   TIMESTAMPTZ DEFAULT NOW(),
    fecha_devolucion TIMESTAMPTZ,
    estado           VARCHAR(20) DEFAULT 'ACTIVO'  -- ACTIVO / DEVUELTO
);
