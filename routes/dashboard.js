const express = require('express');
const router = express.Router();
const { ensureAuth } = require('../middlewares/authMiddleware');

// Customer Dashboard
router.get('/customer/dashboard', ensureAuth, (req, res) => {
  res.render('dashboard/customer', { user: req.session.user });
});

// Provider Dashboard
router.get('/provider/dashboard', ensureAuth, (req, res) => {
  res.render('dashboard/provider', { user: req.session.user });
});

module.exports = router;
