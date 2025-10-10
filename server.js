const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const port = 3000;

// Connect to the database in read-write mode
const db = new sqlite3.Database('./electricshop.db', sqlite3.OPEN_READWRITE, (err) => {
    if (err) {
        console.error(err.message);
    }
    console.log('Connected to the electricshop database.');
});

// Middleware to parse JSON bodies
app.use(express.json());
// Serve static files from the root directory
app.use(express.static(path.join(__dirname, '')));

// API endpoint to get all products
app.get('/api/products', (req, res) => {
    const sql = `SELECT * FROM products`;
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// API endpoint to get a single product by id
app.get('/api/products/:id', (req, res) => {
    const sql = `SELECT * FROM products WHERE id = ?`;
    db.get(sql, [req.params.id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(row);
    });
});

// API endpoint to add a new product
app.post('/api/products', (req, res) => {
    const { name, price, category, brand, image_url, description, status, sku } = req.body;
    const sql = `INSERT INTO products (name, price, category, brand, image_url, description, status, sku) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
    db.run(sql, [name, price, category, brand, image_url, description, status, sku], function(err) {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({ id: this.lastID });
    });
});

// API endpoint to update a product
app.put('/api/products/:id', (req, res) => {
    const { name, price, category, brand, image_url, description, status, sku } = req.body;
    
    let fields = { name, price, category, brand, description, status, sku };
    if (image_url) {
        fields.image_url = image_url;
    }

    const setClauses = Object.keys(fields).map(key => `${key} = ?`).join(', ');
    const params = [...Object.values(fields), req.params.id];

    const sql = `UPDATE products SET ${setClauses} WHERE id = ?`;

    db.run(sql, params, function(err) {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({ changes: this.changes });
    });
});

// API endpoint to delete a product
app.delete('/api/products/:id', (req, res) => {
    const sql = `DELETE FROM products WHERE id = ?`;
    db.run(sql, [req.params.id], function(err) {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({ deleted: this.changes });
    });
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`)
});