const express = require('express');
const router = express.Router();
const Service = require('../models/Service');
const Booking = require('../models/Booking');
const { ensureAuth } = require('../utils/authMiddleware');

// ✅ Customer Dashboard
router.get('/dashboard', ensureAuth, (req, res) => {
  if (req.session.user.role !== 'customer') {
    return res.redirect('/login');
  }

  res.render('dashboard/customer', {
    user: req.session.user
  });
});

// ✅ View All Services
router.get('/services', ensureAuth, async (req, res) => {
  try {
    const services = await Service.find().populate('provider', 'name');
    res.render('customer/services', {
      services,
      user: req.session.user
    });
  } catch (err) {
    console.error('Error loading services:', err);
    res.status(500).send('Error loading services');
  }
});

// ✅ Book a Service
router.post('/book/:id', ensureAuth, async (req, res) => {
  try {
    const serviceId = req.params.id;
    const { date, timeSlot } = req.body;

    const service = await Service.findById(serviceId).populate('provider');
    if (!service) {
      return res.status(404).send('Service not found');
    }

    const booking = new Booking({
      customer: req.session.user._id,
      provider: service.provider._id,
      service: service._id, // Referencing actual Service ObjectId
      date: new Date(date),
      timeSlot
    });

    await booking.save();
    res.redirect('/customer/bookings');
  } catch (err) {
    console.error('Error booking service:', err);
    res.status(500).send('Booking failed');
  }
});

// ✅ View Bookings
router.get('/bookings', ensureAuth, async (req, res) => {
  try {
    const bookings = await Booking.find({ customer: req.session.user._id })
      .populate({
        path: 'service',
        populate: { path: 'provider', select: 'name' }
      })
      .populate('customer', 'name email')
      .populate('provider', 'name');

    res.render('customer/bookings', {
      bookings,
      user: req.session.user
    });
  } catch (err) {
    console.error('Error loading bookings:', err);
    res.status(500).send('Error loading bookings');
  }
});

module.exports = router;
