const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const app = express();
app.use(cors());
app.use(express.json());
const db = new sqlite3.Database('./prestamos.db');
db.run('CREATE TABLE IF NOT EXISTS prestamos (id INTEGER PRIMARY KEY AUTOINCREMENT, usuario_id INTEGER NOT NULL, libro_id INTEGER NOT NULL, fecha TEXT DEFAULT CURRENT_TIMESTAMP)');
app.post('/prestamos', async (req, res) => {
  const { usuario_id, libro_id } = req.body;
  if (!usuario_id || !libro_id) return res.status(400).json({ error: 'Faltan usuario_id o libro_id' });
  try {
    const rU = await fetch(`http://localhost:3001/usuarios/${usuario_id}`);
    if (!rU.ok) return res.status(400).json({ error: 'Usuario no existe' });
    const rL = await fetch(`http://localhost:3002/libros/${libro_id}`);
    if (!rL.ok) return res.status(400).json({ error: 'Libro no existe' });
    const libro = await rL.json();
    if (!libro.disponible) return res.status(400).json({ error: 'Libro no disponible' });
    db.run('INSERT INTO prestamos (usuario_id, libro_id) VALUES (?, ?)', [usuario_id, libro_id], function (err) {
      if (err) return res.status(500).json({ error: err.message });
      const id = this.lastID;
      fetch(`http://localhost:3002/libros/${libro_id}/disponibilidad`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ disponible: 0 })
      }).catch(() => {});
      res.status(201).json({ id, usuario_id, libro_id });
    });
  } catch (e) {
    res.status(502).json({ error: 'Error comunicando con microservicios', detalle: e.message });
  }
});
app.get('/prestamos', (req, res) => {
  db.all('SELECT * FROM prestamos ORDER BY id DESC', [], (err, rows) => {
    err ? res.status(500).json({ error: err.message }) : res.json(rows);
  });
});
app.listen(3003, () => console.log('Prestamos 3003'));
