const User = require('../models/User');
const bcrypt = require('bcrypt');
const { validationResult } = require('express-validator');

// Register a new user (customer or provider)
exports.register = async (req, res) => {
  const {
    name,
    email,
    password,
    role,
    phone,
    address,
    servicesOffered,
    serviceDescription,
    availability
  } = req.body;

  // Debugging: Log the selected role
  console.log('Selected Role:', role);

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render('auth/register', { error: errors.array()[0].msg });
  }

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.render('auth/register', { error: 'Email already registered.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const userData = {
      name,
      email,
      password: hashedPassword,
      role
    };

    // If role is provider, include provider-specific fields
    if (role === 'provider') {
      userData.phone = phone || '';
      userData.address = address || '';
      userData.servicesOffered = servicesOffered || '';
      userData.serviceDescription = serviceDescription || '';
      userData.availability = availability || '';
    }

    const user = new User(userData);
    await user.save();

    // Save user to session
    req.session.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    // Redirect to role-specific dashboard
    res.redirect(`/${role}/dashboard`);
  } catch (err) {
    console.error('Registration Error:', err);
    res.render('auth/register', {
      error: 'Something went wrong. Please try again.'
    });
  }
};

// Login user
exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.render('auth/login', { error: 'Invalid email or password.' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.render('auth/login', { error: 'Invalid email or password.' });
    }

    // Save user to session
    req.session.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    // Redirect to role-specific dashboard
    res.redirect(`/${user.role}/dashboard`);
  } catch (err) {
    console.error('Login Error:', err);
    res.render('auth/login', {
      error: 'Something went wrong. Please try again.'
    });
  }
};

// Logout user
exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout Error:', err);
    }
    res.redirect('/');
  });
};
