const express = require("express");
const { Order, InsufficientStockError } = require("../models/Order");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

router.post("/", requireAuth, (req, res) => {
  const { items } = req.body;
  try {
    const order = Order.create(req.user.id, items);
    res.status(201).json(order);
  } catch (err) {
    if (err instanceof InsufficientStockError) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    res.status(400).json({ error: err.message });
  }
});

router.get("/", requireAuth, (req, res) => {
  const orders = req.user.role === "admin" ? Order.findAll() : Order.findAllForUser(req.user.id);
  res.json(orders);
});

router.get("/:id", requireAuth, (req, res) => {
  const order = Order.findById(req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found" });
  if (req.user.role !== "admin" && order.user_id !== Number(req.user.id)) {
    return res.status(403).json({ error: "Not authorized to view this order" });
  }
  res.json(order);
});

module.exports = router;
