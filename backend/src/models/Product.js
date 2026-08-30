const db = require("../db");

const Product = {
  create({ sku, name, description = "", price_cents, stock_quantity = 0, reorder_level = 5 }) {
    const stmt = db.prepare(`
      INSERT INTO products (sku, name, description, price_cents, stock_quantity, reorder_level)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const info = stmt.run(sku, name, description, price_cents, stock_quantity, reorder_level);
    return Product.findById(info.lastInsertRowid);
  },

  findAll() {
    return db.prepare("SELECT * FROM products ORDER BY name").all();
  },

  findById(id) {
    return db.prepare("SELECT * FROM products WHERE id = ?").get(id);
  },

  findBySku(sku) {
    return db.prepare("SELECT * FROM products WHERE sku = ?").get(sku);
  },

  update(id, fields) {
    const current = Product.findById(id);
    if (!current) return null;
    const merged = { ...current, ...fields };
    db.prepare(`
      UPDATE products
      SET name = ?, description = ?, price_cents = ?, stock_quantity = ?, reorder_level = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(merged.name, merged.description, merged.price_cents, merged.stock_quantity, merged.reorder_level, id);
    return Product.findById(id);
  },

  delete(id) {
    return db.prepare("DELETE FROM products WHERE id = ?").run(id);
  },

  lowStock() {
    return db
      .prepare("SELECT * FROM products WHERE stock_quantity <= reorder_level ORDER BY stock_quantity ASC")
      .all();
  },
};

module.exports = Product;
