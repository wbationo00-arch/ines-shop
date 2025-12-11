const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const db = new sqlite3.Database(path.join(__dirname, 'db', 'ines_shop.db'));

// Créer les tables si elles n'existent pas
const initSQL = `
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  image_url TEXT,
  price INTEGER NOT NULL,
  currency TEXT DEFAULT 'FCFA',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS contacts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);`;
db.exec(initSQL);

// API pour ajouter un produit
app.post('/api/product', (req, res) => {
  const { title, image, price } = req.body;
  db.run(
    'INSERT INTO products (title,image_url,price) VALUES (?,?,?)',
    [title, image, price],
    function(err) {
      if (err) return res.status(500).json({ error: 'DB error' });
      res.json({ ok: true, id: this.lastID });
    }
  );
});

// API pour récupérer les produits
app.get('/api/products', (req, res) => {
  db.all('SELECT * FROM products ORDER BY created_at DESC', (err, rows) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    res.json(rows);
  });
});

// API pour formulaire contact
app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body;
  db.run(
    'INSERT INTO contacts (name,email,message) VALUES (?,?,?)',
    [name, email, message],
    err => {
      if (err) return res.status(500).json({ error: 'DB error' });
      res.json({ ok: true });
    }
  );
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`INÈS SHOP en ligne sur http://localhost:${PORT}`));