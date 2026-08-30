require("./setup");
const request = require("supertest");
const app = require("../src/app");

async function registerAndLogin(role = "admin") {
  const email = `${role}-${Date.now()}-${Math.random()}@example.com`;
  await request(app).post("/api/auth/register").send({
    email,
    password: "password123",
    name: role,
    role,
  });
  const res = await request(app).post("/api/auth/login").send({ email, password: "password123" });
  return res.body.token;
}

async function createProduct(token, overrides = {}) {
  const res = await request(app)
    .post("/api/products")
    .set("Authorization", `Bearer ${token}`)
    .send({
      sku: `SKU-${Date.now()}-${Math.random()}`,
      name: "Test Widget",
      price_cents: 1000,
      stock_quantity: 10,
      ...overrides,
    });
  return res.body;
}

describe("Products", () => {
  it("only allows admins to create products", async () => {
    const staffToken = await registerAndLogin("staff");
    const res = await request(app)
      .post("/api/products")
      .set("Authorization", `Bearer ${staffToken}`)
      .send({ sku: "X1", name: "Nope", price_cents: 500 });
    expect(res.status).toBe(403);
  });

  it("rejects duplicate SKUs", async () => {
    const adminToken = await registerAndLogin("admin");
    const product = await createProduct(adminToken, { sku: "DUP-1" });
    const res = await request(app)
      .post("/api/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ sku: "DUP-1", name: "Dup", price_cents: 500 });
    expect(res.status).toBe(409);
  });
});

describe("Orders — stock-safe transaction", () => {
  it("creates an order and decrements stock atomically", async () => {
    const adminToken = await registerAndLogin("admin");
    const product = await createProduct(adminToken, { stock_quantity: 10, price_cents: 500 });

    const res = await request(app)
      .post("/api/orders")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ items: [{ product_id: product.id, quantity: 3 }] });

    expect(res.status).toBe(201);
    expect(res.body.total_cents).toBe(1500);
    expect(res.body.items).toHaveLength(1);

    const productAfter = await request(app)
      .get(`/api/products/${product.id}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(productAfter.body.stock_quantity).toBe(7);
  });

  it("rejects an order that exceeds available stock and leaves stock untouched", async () => {
    const adminToken = await registerAndLogin("admin");
    const product = await createProduct(adminToken, { stock_quantity: 2 });

    const res = await request(app)
      .post("/api/orders")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ items: [{ product_id: product.id, quantity: 5 }] });

    expect(res.status).toBe(409);

    const productAfter = await request(app)
      .get(`/api/products/${product.id}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(productAfter.body.stock_quantity).toBe(2); // unchanged
  });

  it("rolls back the whole order if any single line item is insufficient (no partial deduction)", async () => {
    const adminToken = await registerAndLogin("admin");
    const okProduct = await createProduct(adminToken, { stock_quantity: 10 });
    const lowProduct = await createProduct(adminToken, { stock_quantity: 1 });

    const res = await request(app)
      .post("/api/orders")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        items: [
          { product_id: okProduct.id, quantity: 2 },
          { product_id: lowProduct.id, quantity: 5 },
        ],
      });

    expect(res.status).toBe(409);

    const okAfter = await request(app)
      .get(`/api/products/${okProduct.id}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(okAfter.body.stock_quantity).toBe(10); // untouched despite being valid on its own
  });

  it("prevents staff from viewing another user's order", async () => {
    const adminToken = await registerAndLogin("admin");
    const staffToken = await registerAndLogin("staff");
    const product = await createProduct(adminToken, { stock_quantity: 5 });

    const orderRes = await request(app)
      .post("/api/orders")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ items: [{ product_id: product.id, quantity: 1 }] });

    const res = await request(app)
      .get(`/api/orders/${orderRes.body.id}`)
      .set("Authorization", `Bearer ${staffToken}`);
    expect(res.status).toBe(403);
  });
});
