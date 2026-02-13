const express = require('express');
const router = express.Router();
const { ensureAuth } = require('../utils/authMiddleware');
const Service = require('../models/Service');

// ✅ Provider Dashboard - Show all services of logged-in provider
router.get('/dashboard', ensureAuth, async (req, res) => {
  try {
    const services = await Service.find({ provider: req.session.user._id });
    res.render('dashboard/provider', { user: req.session.user, services });
  } catch (err) {
    console.error(err);
    res.send('Failed to load dashboard');
  }
});

// ✅ Render Add Service Form
router.get('/add-services', ensureAuth, (req, res) => {
  res.render('provider/add-services', { user: req.session.user });
});

// ✅ Handle Add Service Form Submission
router.post('/add-services', ensureAuth, async (req, res) => {
  const { title, description, category, price, availability } = req.body;
  try {
    const newService = new Service({
      provider: req.session.user._id,
      title,
      description,
      category,
      price,
      availability
    });
    await newService.save();
    res.redirect('/dashboard/provider');
  } catch (err) {
    console.error(err);
    res.send('Error adding service');
  }
});

module.exports = router;
