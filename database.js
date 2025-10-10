const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const db = new sqlite3.Database('./electricshop.db', (err) => {
    if (err) {
        console.error(err.message);
    }
    console.log('Connected to the electricshop database.');
});

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        price REAL NOT NULL,
        category TEXT,
        brand TEXT,
        image_url TEXT,
        description TEXT,
        status TEXT,
        sku TEXT
    )`, (err) => {
        if (err) {
            return console.error(err.message);
        }
        console.log('Products table created or already exists.');

        // Check if table is empty before populating
        db.get("SELECT COUNT(*) as count FROM products", (err, row) => {
            if (err) {
                return console.error(err.message);
            }

            if (row.count === 0) {
                console.log('Populating products table...');
                const productsPath = path.resolve(__dirname, 'data', 'products.json');
                const products = JSON.parse(fs.readFileSync(productsPath, 'utf8'));

                const stmt = db.prepare("INSERT INTO products (name, price, category, brand, image_url, description, status, sku) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
                for (const product of products) {
                    stmt.run(product.name, product.price, product.category, product.brand, product.image_url, product.description, product.status, product.sku);
                }
                stmt.finalize((err) => {
                    if (err) {
                        console.error('Error populating data:', err.message);
                    } else {
                        console.log('Products table populated successfully.');
                    }
                    db.close();
                });
            } else {
                console.log('Products table already populated.');
                db.close();
            }
        });
    });
});
