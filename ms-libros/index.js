// Dependencias y configuración inicial de Express, CORS y JSON
const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const app = express();
app.use(cors());
app.use(express.json());

// Conexión aislada a SQLite para el microservicio de Libros
const db = new sqlite3.Database('./libros.db');
// Tabla independiente de libros (disponible: 1 = libre, 0 = prestado)
db.run('CREATE TABLE IF NOT EXISTS libros (id INTEGER PRIMARY KEY AUTOINCREMENT, titulo TEXT NOT NULL, autor TEXT NOT NULL, disponible INTEGER DEFAULT 1)');

// POST /libros: valida título y autor antes de insertar el libro
app.post('/libros', (req, res) => {
  const { titulo, autor } = req.body;
  if (!titulo || !autor) return res.status(400).json({ error: 'Faltan datos' });
  // Inserción del libro marcado inicialmente como disponible (1)
  db.run('INSERT INTO libros (titulo, autor, disponible) VALUES (?, ?, 1)', [titulo, autor], function (err) {
    if (err) return res.status(400).json({ error: 'No se pudo registrar' });
    res.status(201).json({ id: this.lastID, titulo, autor, disponible: 1 });
  });
});

// GET /libros: consulta libros (todos si ?todos=1 o solo disponibles por defecto)
app.get('/libros', (req, res) => {
  const sql = req.query.todos === '1' ? 'SELECT * FROM libros' : 'SELECT * FROM libros WHERE disponible = 1';
  db.all(sql, [], (err, rows) => err ? res.status(500).json({ error: err.message }) : res.json(rows));
});

// GET /libros/:id: consulta un libro por ID para validación
app.get('/libros/:id', (req, res) => {
  db.get('SELECT * FROM libros WHERE id = ?', [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Libro no encontrado' });
    res.json(row);
  });
});

// PATCH /libros/:id/disponibilidad: actualiza estado tras préstamo o devolución
app.patch('/libros/:id/disponibilidad', (req, res) => {
  const disponible = req.body.disponible ? 1 : 0;
  db.run('UPDATE libros SET disponible = ? WHERE id = ?', [disponible, req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Libro no encontrado' });
    res.json({ id: Number(req.params.id), disponible });
  });
});

// Levanta el microservicio de Libros en el puerto 3002
app.listen(3002, () => console.log('Libros 3002'));
