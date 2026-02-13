const express = require('express');
const router = express.Router();
const Service = require('../models/Service');
const Booking = require('../models/Booking');
const { ensureAuth } = require('../utils/authMiddleware');


// View all services
router.get('/services', async (req, res) => {
  try {
    const services = await Service.find().populate('provider', 'name');
    res.render('customer/services', { services, user: req.session.user });
  } catch (err) {
    console.error(err);
    res.send('Error loading services');
  }
});

// Book a service
router.post('/book/:id', async (req, res) => {
  try {
    if (!req.session.user || req.session.user.role !== 'customer') {
      return res.redirect('/login');
    }

    const serviceId = req.params.id;
    const booking = new Booking({
      customer: req.session.user._id,
      service: serviceId
    });

    await booking.save();
    res.redirect('/customer/bookings');
  } catch (err) {
    console.error(err);
    res.send('Error booking service');
  }
});

// View customer bookings
router.get('/customer/bookings', ensureAuth, async (req, res) => {
  try {
    const bookings = await Booking.find({ customer: req.session.user._id })
      .populate('service')
      .populate('customer');

    res.render('customer/bookings', { bookings, user: req.session.user });
  } catch (err) {
    console.error(err);
    res.send('Error loading bookings');
  }
});

module.exports = router;
