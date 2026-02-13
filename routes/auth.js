const express = require('express');
const router = express.Router();
const User = require('../models/User');

// ✅ Render Register Page
router.get('/register', (req, res) => {
  res.render('auth/register', { error: null });
});

// ✅ Register User
router.post('/register', async (req, res) => {
  try {
    const {
      name, email, password, role,
      phone, address, servicesOffered,
      serviceDescription, availability
    } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.render('auth/register', { error: 'Email already registered' });
    }

    const user = new User({
      name,
      email,
      password,
      role,
      phone,
      address,
      servicesOffered: servicesOffered ? servicesOffered.split(',').map(s => s.trim()) : [],
      serviceDescription,
      availability
    });

    await user.save();
    console.log(`✅ Registered new ${role}: ${email}`);
    res.redirect('/auth/login');
  } catch (err) {
    console.error('❌ Registration Error:', err);
    res.render('auth/register', { error: 'Registration failed. Try again.' });
  }
});

// ✅ Render Login Page
router.get('/login', (req, res) => {
  res.render('auth/login', { error: null });
});

// ✅ Login User
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    console.log('📩 Login attempt for:', email);

    const user = await User.findOne({ email });

    if (!user) {
      console.log('❌ User not found');
      return res.render('auth/login', { error: 'Invalid email or password' });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      console.log('❌ Incorrect password');
      return res.render('auth/login', { error: 'Invalid email or password' });
    }

    req.session.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    console.log(`✅ Login successful for ${user.email} as ${user.role}`);
    res.redirect(`/${user.role}/dashboard`);

  } catch (err) {
    console.error('❌ Login Error:', err);
    res.render('auth/login', { error: 'Something went wrong' });
  }
});

module.exports = router;
