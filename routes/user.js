const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcrypt');

// GET register page
router.get('/register', (req, res) => {
  res.render('register');
});

// POST register
router.post('/register', async (req, res) => {
  const { name, email, password, role } = req.body;
  const hash = await bcrypt.hash(password, 10);
  const user = new User({ name, email, password: hash, role });
  await user.save();
  res.redirect('/login');
});

// GET login
router.get('/login', (req, res) => res.render('login'));

// POST login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (user && await bcrypt.compare(password, user.password)) {
    req.session.user = user;
    if (user.role === 'admin') return res.redirect('/admin');
    if (user.role === 'provider') return res.redirect('/provider');
    return res.redirect('/customer');
  }
  res.redirect('/login');
});

module.exports = router;
