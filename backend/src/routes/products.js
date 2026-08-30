const express = require("express");
const Product = require("../models/Product");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

router.get("/", requireAuth, (req, res) => {
  res.json(Product.findAll());
});

router.get("/low-stock", requireAuth, (req, res) => {
  res.json(Product.lowStock());
});

router.get("/:id", requireAuth, (req, res) => {
  const product = Product.findById(req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });
  res.json(product);
});

router.post("/", requireAuth, requireRole("admin"), (req, res) => {
  const { sku, name, description, price_cents, stock_quantity, reorder_level } = req.body;
  if (!sku || !name || !Number.isInteger(price_cents) || price_cents < 0) {
    return res.status(400).json({ error: "sku, name, and non-negative integer price_cents are required" });
  }
  if (Product.findBySku(sku)) {
    return res.status(409).json({ error: `SKU "${sku}" already exists` });
  }
  const product = Product.create({ sku, name, description, price_cents, stock_quantity, reorder_level });
  res.status(201).json(product);
});

router.put("/:id", requireAuth, requireRole("admin"), (req, res) => {
  const updated = Product.update(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: "Product not found" });
  res.json(updated);
});

router.delete("/:id", requireAuth, requireRole("admin"), (req, res) => {
  const result = Product.delete(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: "Product not found" });
  res.status(204).send();
});

module.exports = router;
