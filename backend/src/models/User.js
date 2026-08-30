const db = require("../db");
const bcrypt = require("bcryptjs");

const User = {
  create({ email, password, name, role = "staff" }) {
    const password_hash = bcrypt.hashSync(password, 10);
    const stmt = db.prepare(
      "INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)"
    );
    const info = stmt.run(email.toLowerCase(), password_hash, name, role);
    return User.findById(info.lastInsertRowid);
  },

  findByEmail(email) {
    return db
      .prepare("SELECT * FROM users WHERE email = ?")
      .get(email.toLowerCase());
  },

  findById(id) {
    return db
      .prepare("SELECT id, email, name, role, created_at FROM users WHERE id = ?")
      .get(id);
  },

  verifyPassword(user, password) {
    return bcrypt.compareSync(password, user.password_hash);
  },
};

module.exports = User;
