// Dependencias y cliente HTTP (axios) para comunicación entre microservicios
const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const axios = require('axios');
const app = express();
app.use(cors());
app.use(express.json());

// Conexión aislada a SQLite para el microservicio de Préstamos
const db = new sqlite3.Database('./prestamos.db');
// Tabla independiente del historial de préstamos
db.run('CREATE TABLE IF NOT EXISTS prestamos (id INTEGER PRIMARY KEY AUTOINCREMENT, usuario_id INTEGER NOT NULL, libro_id INTEGER NOT NULL, fecha TEXT NOT NULL)');

// POST /prestamos: valida usuario (3001) y disponibilidad del libro (3002) antes de insertar
app.post('/prestamos', async (req, res) => {
  const { usuario_id, libro_id } = req.body;
  if (!usuario_id || !libro_id) return res.status(400).json({ error: 'Faltan datos' });

  try {
    // Validación inter-servicio 1: confirmar que el usuario existe
    const usuarioResp = await axios.get(`http://localhost:3001/usuarios/${usuario_id}`);
    // Validación inter-servicio 2: verificar que el libro exista y esté disponible (1)
    const libroResp = await axios.get(`http://localhost:3002/libros/${libro_id}`);
    const libro = libroResp.data;
    if (!libro || libro.disponible !== 1) {
      return res.status(409).json({ error: 'Libro no disponible' });
    }

    // Registro del préstamo tras pasar ambas validaciones
    const fecha = new Date().toISOString().slice(0, 10);
    db.run('INSERT INTO prestamos (usuario_id, libro_id, fecha) VALUES (?, ?, ?)', [usuario_id, libro_id, fecha], async function (err) {
      if (err) return res.status(500).json({ error: 'Error al registrar préstamo' });
      // Actualizar disponibilidad del libro a prestado (0) en ms-libros
      await axios.patch(`http://localhost:3002/libros/${libro_id}/disponibilidad`, { disponible: 0 });
      res.status(201).json({
        id: this.lastID,
        usuario_id: Number(usuario_id),
        libro_id: Number(libro_id),
        usuario_nombre: usuarioResp.data.nombre,
        libro_titulo: libro.titulo,
        fecha
      });
    });
  } catch (error) {
    // Propagar 404 si no existe usuario/libro o 502 si falla la comunicación entre servicios
    if (error.response && error.response.status === 404) {
      return res.status(404).json({ error: 'Usuario o libro no encontrado' });
    }
    return res.status(502).json({ error: 'Error de comunicación entre microservicios' });
  }
});

// GET /prestamos: consulta el historial de préstamos
app.get('/prestamos', (req, res) => {
  db.all('SELECT * FROM prestamos ORDER BY id DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Levanta el microservicio de Préstamos en el puerto 3003
app.listen(3003, () => console.log('Préstamos 3003'));

