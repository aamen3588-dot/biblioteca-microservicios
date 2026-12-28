# Biblioteca - Microservicios (Actividad #6)

Sistema web de biblioteca basado en arquitectura de microservicios con Node.js, Express y SQLite, conectado a un frontend estático mediante Fetch API.

## Arquitectura

- **ms-usuarios** (`http://localhost:3001`): gestión de usuarios y persistencia en SQLite.
- **ms-libros** (`http://localhost:3002`): gestión del catálogo de libros y estado de disponibilidad.
- **ms-prestamos** (`http://localhost:3003`): registro de préstamos con validación cruzada hacia usuarios y libros.
- **frontend** (`http://localhost:5500` o puerto asignado por `serve`): interfaz web con tarjetas para operar los tres servicios.

## Ejecución local

1. Instalar dependencias e iniciar cada microservicio en su respectiva carpeta (`ms-usuarios`, `ms-libros`, `ms-prestamos`):
   ```bash
   npm install
   node index.js
