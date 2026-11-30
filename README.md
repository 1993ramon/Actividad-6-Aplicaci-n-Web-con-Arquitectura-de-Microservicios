# 📚 Biblioteca Digital — Arquitectura de Microservicios

**Actividad #6 · Unidad 3: Arquitectura de Microservicios**

Aplicación web para gestionar una biblioteca dividida en tres microservicios independientes. Cada uno tiene su propia base de datos en PostgreSQL y expone una API REST; el frontend consume las tres APIs.

## Arquitectura

```
                  ┌──────────────────────┐
                  │  Frontend (HTML/JS)  │
                  └──────────┬───────────┘
          ┌──────────────────┼──────────────────┐
          ▼                  ▼                  ▼
 ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
 │ Usuarios :3001  │ │  Libros :3002   │ │ Préstamos :3003 │
 └────────┬────────┘ └────────┬────────┘ └────────┬────────┘
          ▼                   ▼                   ▼
     usuarios_db          libros_db         prestamos_db
```

El microservicio de **Préstamos** llama a **Usuarios** (¿el usuario existe?) y a **Libros** (¿el libro está disponible?) antes de registrar un préstamo.

## Tecnologías

- Node.js + Express (APIs REST)
- PostgreSQL (una base de datos por microservicio)
- HTML, CSS y JavaScript (frontend)

## Endpoints

| Servicio | Método | Ruta | Descripción |
|---|---|---|---|
| Usuarios | POST | `/usuarios` | Registrar usuario |
| Usuarios | GET | `/usuarios` | Consultar usuarios registrados |
| Usuarios | GET | `/usuarios/:id` | Consultar un usuario |
| Libros | POST | `/libros` | Registrar libro |
| Libros | GET | `/libros` | Consultar todos los libros |
| Libros | GET | `/libros/disponibles` | Consultar libros disponibles |
| Libros | PUT | `/libros/:id/disponibilidad` | Cambiar disponibilidad |
| Préstamos | POST | `/prestamos` | Registrar préstamo (con validación) |
| Préstamos | GET | `/prestamos` | Consultar historial de préstamos |
| Préstamos | PUT | `/prestamos/:id/devolver` | Registrar devolución |

## Cómo ejecutar

1. Instalar [Node.js](https://nodejs.org) 18 o superior y [PostgreSQL](https://www.postgresql.org/download/).
2. Crear las bases de datos y tablas:
   ```bash
   psql -U postgres -f database/script.sql
   ```
3. Instalar dependencias de todos los servicios:
   ```bash
   npm run instalar
   ```
4. Iniciar los tres microservicios a la vez:
   ```bash
   npm run iniciar
   ```
5. Abrir `frontend/index.html` en el navegador (o con la extensión Live Server de VS Code).

> Por defecto se usa el usuario `postgres` con contraseña `postgres`. Si su contraseña es distinta, defina la variable `DB_PASSWORD` antes de iniciar, por ejemplo en PowerShell: `$env:DB_PASSWORD="mi_clave"; npm run iniciar`.

## Aportes por integrante

| Integrante | Aporte |
|---|---|
| Ramón Antonio Dueñas Paz | Script de base de datos en PostgreSQL (tres bases independientes), microservicio de Usuarios y microservicio de Libros |
| Martín Rolando Quijije Quijije | Microservicio de Préstamos con la comunicación entre servicios, frontend web y documentación del repositorio |
