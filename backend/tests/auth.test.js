require("./setup");
const request = require("supertest");
const app = require("../src/app");

describe("Auth", () => {
  it("registers a new user and returns a token", async () => {
    const res = await request(app).post("/api/auth/register").send({
      email: "alice@example.com",
      password: "password123",
      name: "Alice",
    });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe("alice@example.com");
    expect(res.body.user.password_hash).toBeUndefined();
  });

  it("rejects duplicate email registration", async () => {
    await request(app).post("/api/auth/register").send({
      email: "bob@example.com",
      password: "password123",
      name: "Bob",
    });
    const res = await request(app).post("/api/auth/register").send({
      email: "bob@example.com",
      password: "password456",
      name: "Bob 2",
    });
    expect(res.status).toBe(409);
  });

  it("logs in with correct credentials and rejects wrong password", async () => {
    await request(app).post("/api/auth/register").send({
      email: "carol@example.com",
      password: "correct-password",
      name: "Carol",
    });

    const good = await request(app).post("/api/auth/login").send({
      email: "carol@example.com",
      password: "correct-password",
    });
    expect(good.status).toBe(200);
    expect(good.body.token).toBeDefined();

    const bad = await request(app).post("/api/auth/login").send({
      email: "carol@example.com",
      password: "wrong-password",
    });
    expect(bad.status).toBe(401);
  });

  it("rejects requests to protected routes without a token", async () => {
    const res = await request(app).get("/api/products");
    expect(res.status).toBe(401);
  });
});
