const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

// Promise-based wrapper for database operations
function run(db, sql, params = []) {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function(err) {
            if (err) {
                reject(err);
            } else {
                resolve(this);
            }
        });
    });
}

function get(db, sql, params = []) {
    return new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
            if (err) {
                reject(err);
            } else {
                resolve(row);
            }
        });
    });
}

async function setupDatabase() {
    const db = new sqlite3.Database('./electricshop.db');
    console.log('Connected to the electricshop database.');

    try {
        await run(db, `CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            price REAL NOT NULL,
            category TEXT,
            brand TEXT,
            image_url TEXT,
            description TEXT,
            status TEXT,
            sku TEXT
        )`);
        console.log('Products table created or already exists.');

        const productCount = await get(db, "SELECT COUNT(*) as count FROM products");

        if (productCount.count === 0) {
            console.log('Populating products table...');
            const productsPath = path.resolve(__dirname, 'data', 'products.json');
            const products = JSON.parse(fs.readFileSync(productsPath, 'utf8'));

            for (const product of products) {
                await run(db, "INSERT INTO products (name, price, category, brand, image_url, description, status, sku) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", 
                    [product.name, product.price, product.category, product.brand, product.image_url, product.description, product.status, product.sku]);
            }
            console.log('Products table populated.');
        }

        await run(db, `CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_name TEXT NOT NULL,
            address TEXT NOT NULL,
            phone TEXT NOT NULL,
            payment_method TEXT NOT NULL,
            total REAL NOT NULL,
            status TEXT DEFAULT 'Pending',
            order_date DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);
        console.log('Orders table created or already exists.');

        await run(db, `CREATE TABLE IF NOT EXISTS order_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INTEGER NOT NULL,
            product_id INTEGER NOT NULL,
            quantity INTEGER NOT NULL,
            price REAL NOT NULL,
            FOREIGN KEY (order_id) REFERENCES orders (id),
            FOREIGN KEY (product_id) REFERENCES products (id)
        )`);
        console.log('Order items table created or already exists.');

    } catch (error) {
        console.error('Error setting up database:', error.message);
    } finally {
        db.close((err) => {
            if (err) {
                console.error(err.message);
            }
            console.log('Closed the database connection.');
        });
    }
}

setupDatabase();