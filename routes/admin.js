const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Service = require('../models/Service');
const { ensureAuth } = require('../utils/authMiddleware');


// View admin dashboard
router.get('/dashboard', ensureAuth, async (req, res) => {
  if (!req.session.user || req.session.user.role !== 'admin') {
    return res.redirect('/login');
  }

  try {
    const users = await User.find({ role: { $ne: 'admin' } });
    const services = await Service.find().populate('provider', 'name');

    res.render('admin/dashboard', {
      user: req.session.user,
      users,
      services
    });
  } catch (err) {
    console.error(err);
    res.send('Error loading admin dashboard');
  }
});

module.exports = router;
