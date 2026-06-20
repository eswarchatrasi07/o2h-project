const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const db = require('../config/db');

const User = {
  findByEmail(email) {
    return db.get('users').find({ email: email.toLowerCase() }).value();
  },

  findById(id) {
    return db.get('users').find({ id }).value();
  },

  create({ name, email, password }) {
    const hashed = bcrypt.hashSync(password, 10);
    const user = {
      id: uuidv4(),
      name,
      email: email.toLowerCase(),
      password: hashed,
      created_at: new Date().toISOString(),
    };
    db.get('users').push(user).write();
    return user;
  },

  comparePassword(plain, hashed) {
    return bcrypt.compareSync(plain, hashed);
  },

  toSafeJSON(user) {
    const { password, ...safe } = user;
    return safe;
  },
};

module.exports = User;
