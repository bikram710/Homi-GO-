const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const User = require('../models/User');

// Home Page
router.get('/', (req, res) => {
  const user = req.session.user || null;
  res.render('index', { user });
});

// Show Register Page
router.get('/register', (req, res) => {
  res.render('auth/register', { error: null });
});

// Register Handler
router.post('/register', async (req, res) => {
  const { name, email, password, role } = req.body;

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.render('auth/register', { error: 'Email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ name, email, password: hashedPassword, role });
    await newUser.save();

    req.session.user = {
      _id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role
    };

    if (role === 'customer') {
      return res.redirect('/customer/dashboard');
    } else if (role === 'provider') {
      return res.redirect('/provider/dashboard');
    } else {
      return res.redirect('/');
    }
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).send('Server Error');
  }
});

// Show Login Page
router.get('/login', (req, res) => {
  res.render('auth/login', { error: null });
});

// Login Handler
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.render('auth/login', { error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.render('auth/login', { error: 'Invalid email or password' });
    }

    req.session.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    if (user.role === 'customer') {
      return res.redirect('/customer/dashboard');
    } else if (user.role === 'provider') {
      return res.redirect('/provider/dashboard');
    } else {
      return res.redirect('/');
    }
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).send('Server Error');
  }
});

// Logout Handler
router.get('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) {
      console.error('Logout error:', err);
      return res.redirect('/');
    }
    res.clearCookie('connect.sid');
    res.redirect('/login');
  });
});

module.exports = router;
