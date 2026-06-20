const jwt = require('jsonwebtoken');
const User = require('../models/User');

function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_SECRET || 'dev_secret',
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
}

/** POST /auth/register */
function register(req, res) {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email and password are required.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters.' });
  }
  if (User.findByEmail(email)) {
    return res.status(409).json({ message: 'An account with this email already exists.' });
  }

  const user = User.create({ name, email, password });
  const token = generateToken(user);
  res.status(201).json({ token, user: User.toSafeJSON(user) });
}

/** POST /auth/login */
function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  const user = User.findByEmail(email);
  if (!user || !User.comparePassword(password, user.password)) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }

  const token = generateToken(user);
  res.json({ token, user: User.toSafeJSON(user) });
}

/** GET /auth/me */
function me(req, res) {
  const user = User.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ message: 'User not found.' });
  }
  res.json(User.toSafeJSON(user));
}

module.exports = { register, login, me };
