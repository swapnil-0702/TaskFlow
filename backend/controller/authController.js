const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

const ensureJwtSecret = () => {
  if (!process.env.JWT_SECRET) {
    const error = new Error('JWT configuration is missing');
    error.statusCode = 500;
    throw error;
  }
};

const createToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
});

const register = async (req, res, next) => {
  try {
    ensureJwtSecret();
    const { name, email, password } = req.body || {};

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      typeof email !== 'string' ||
      !EMAIL_PATTERN.test(email.trim()) ||
      typeof password !== 'string' ||
      password.length < 6
    ) {
      return res.status(400).json({
        success: false,
        message: 'Provide a name, a valid email address, and a password of at least 6 characters',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    const token = createToken(user._id);
    return res.status(201).json({ success: true, token, user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists' });
    }

    return next(error);
  }
};

const login = async (req, res, next) => {
  try {
    ensureJwtSecret();
    const { email, password } = req.body || {};

    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    const passwordMatches = user ? await bcrypt.compare(password, user.password) : false;

    if (!user || !passwordMatches) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = createToken(user._id);
    return res.status(200).json({ success: true, token, user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
};

const getMe = (req, res) => {
  return res.status(200).json({ success: true, user: publicUser(req.user) });
};

module.exports = { register, login, getMe };
