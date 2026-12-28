const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const app = express();
app.use(cors());
app.use(express.json());
const db = new sqlite3.Database('./usuarios.db');
db.run('CREATE TABLE IF NOT EXISTS usuarios (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, correo TEXT UNIQUE NOT NULL)');
app.post('/usuarios', (req, res) => {
  const { nombre, correo } = req.body;
  if (!nombre || !correo) return res.status(400).json({ error: 'Faltan datos' });
  db.run('INSERT INTO usuarios (nombre, correo) VALUES (?, ?)', [nombre, correo], function (err) {
    if (err) return res.status(400).json({ error: 'Correo duplicado' });
    res.status(201).json({ id: this.lastID, nombre, correo });
  });
});
app.get('/usuarios', (req, res) => db.all('SELECT * FROM usuarios', [], (e, r) => res.json(r)));
app.get('/usuarios/:id', (req, res) => db.get('SELECT * FROM usuarios WHERE id = ?', [req.params.id], (e, r) => r ? res.json(r) : res.status(404).json({ error: 'No encontrado' })));
app.listen(3001, () => console.log('Usuarios 3001'));
