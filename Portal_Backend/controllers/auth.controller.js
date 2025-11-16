const User = require('../db/models/user.model'); // Update path to new MySQL model
const jwt = require('jsonwebtoken');

const signToken = (user) => {
  const payload = { id: user.id, email: user.email, role: user.role }; // Use user.id
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
};

exports.register = async (req, res) => {
  const { name, email, password, role } = req.body;
  try {
    const existing = await User.findByEmail(email); // Use findByEmail
    if (existing) return res.status(400).json({ message: 'Email already used' });
    const user = await User.create({ name, email, password, role });
    const token = signToken(user);
    res.status(201).json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role }}); // Use user.id
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findByEmail(email); // Use findByEmail
    if(!user) return res.status(400).json({ message: 'Invalid credentials' });
    const ok = await User.comparePassword(password, user.password); // Use static comparePassword
    if(!ok) return res.status(400).json({ message: 'Invalid credentials' });
    const token = signToken(user);
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role }}); // Use user.id
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};
