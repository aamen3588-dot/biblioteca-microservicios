const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const app = express();
app.use(cors());
app.use(express.json());
const db = new sqlite3.Database('./libros.db');
db.run('CREATE TABLE IF NOT EXISTS libros (id INTEGER PRIMARY KEY AUTOINCREMENT, titulo TEXT NOT NULL, autor TEXT NOT NULL, disponible INTEGER DEFAULT 1)');
app.post('/libros', (req, res) => {
  const { titulo, autor } = req.body;
  if (!titulo || !autor) return res.status(400).json({ error: 'Faltan datos' });
  db.run('INSERT INTO libros (titulo, autor, disponible) VALUES (?, ?, 1)', [titulo, autor], function (err) {
    if (err) return res.status(400).json({ error: 'No se pudo registrar' });
    res.status(201).json({ id: this.lastID, titulo, autor, disponible: 1 });
  });
});
app.get('/libros', (req, res) => {
  const sql = req.query.todos === '1' ? 'SELECT * FROM libros' : 'SELECT * FROM libros WHERE disponible = 1';
  db.all(sql, [], (err, rows) => err ? res.status(500).json({ error: err.message }) : res.json(rows));
});
app.get('/libros/:id', (req, res) => {
  db.get('SELECT * FROM libros WHERE id = ?', [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Libro no encontrado' });
    res.json(row);
  });
});
app.patch('/libros/:id/disponibilidad', (req, res) => {
  const disponible = req.body.disponible ? 1 : 0;
  db.run('UPDATE libros SET disponible = ? WHERE id = ?', [disponible, req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Libro no encontrado' });
    res.json({ id: Number(req.params.id), disponible });
  });
});
app.listen(3002, () => console.log('Libros 3002'));
