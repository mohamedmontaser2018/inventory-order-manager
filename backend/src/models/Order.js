const db = require("../db");
const Product = require("./Product");

class InsufficientStockError extends Error {
  constructor(productName, available, requested) {
    super(`Insufficient stock for "${productName}": requested ${requested}, available ${available}`);
    this.name = "InsufficientStockError";
    this.statusCode = 409;
  }
}

const Order = {
  /**
   * Creates an order atomically: validates stock for every line item,
   * deducts stock, and inserts the order + items in a single transaction.
   * Throws InsufficientStockError (no partial writes) if any item can't be fulfilled.
   */
  create(userId, items) {
    if (!Array.isArray(items) || items.length === 0) {
      throw new Error("Order must contain at least one item");
    }

    const run = db.transaction((items) => {
      let totalCents = 0;
      const resolvedItems = [];

      for (const { product_id, quantity } of items) {
        if (!Number.isInteger(quantity) || quantity <= 0) {
          throw new Error(`Invalid quantity for product ${product_id}`);
        }
        const product = Product.findById(product_id);
        if (!product) {
          throw new Error(`Product ${product_id} not found`);
        }
        if (product.stock_quantity < quantity) {
          throw new InsufficientStockError(product.name, product.stock_quantity, quantity);
        }
        totalCents += product.price_cents * quantity;
        resolvedItems.push({ product, quantity });
      }

      const orderInfo = db
        .prepare("INSERT INTO orders (user_id, status, total_cents) VALUES (?, 'confirmed', ?)")
        .run(userId, totalCents);
      const orderId = orderInfo.lastInsertRowid;

      const insertItem = db.prepare(
        "INSERT INTO order_items (order_id, product_id, quantity, unit_price_cents) VALUES (?, ?, ?, ?)"
      );
      const decrementStock = db.prepare(
        "UPDATE products SET stock_quantity = stock_quantity - ?, updated_at = datetime('now') WHERE id = ?"
      );

      for (const { product, quantity } of resolvedItems) {
        insertItem.run(orderId, product.id, quantity, product.price_cents);
        decrementStock.run(quantity, product.id);
      }

      return orderId;
    });

    const orderId = run(items);
    return Order.findById(orderId);
  },

  findById(id) {
    const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(id);
    if (!order) return null;
    order.items = db
      .prepare(`
        SELECT oi.id, oi.product_id, p.name AS product_name, oi.quantity, oi.unit_price_cents
        FROM order_items oi
        JOIN products p ON p.id = oi.product_id
        WHERE oi.order_id = ?
      `)
      .all(id);
    return order;
  },

  findAllForUser(userId) {
    return db
      .prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC")
      .all(userId);
  },

  findAll() {
    return db.prepare("SELECT * FROM orders ORDER BY created_at DESC").all();
  },
};

module.exports = { Order, InsufficientStockError };
