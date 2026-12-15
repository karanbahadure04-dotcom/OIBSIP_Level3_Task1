const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const mockStore = require('../config/mockStore');
const emailService = require('../utils/emailService');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretpizzajwtkey_2026_slicecraft';

const generateToken = (id) => {
  return jwt.sign({ id }, JWT_SECRET, { expiresIn: '30d' });
};

// @desc    Register a new customer (email verification link sent)
// @route   POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password.'
      });
    }

    // Generate email verification token (valid for 24 hours)
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    let createdUser = null;

    if (global.isMongoConnected) {
      const userExists = await User.findOne({ email: email.toLowerCase() });
      if (userExists) {
        return res.status(400).json({ success: false, message: 'An account already exists with this email.' });
      }

      createdUser = await User.create({
        name,
        email: email.toLowerCase(),
        password,
        phone: phone || '',
        role: 'user', // Customer registration strictly assigns 'user' role
        isVerified: false,
        emailVerificationToken: verificationToken,
        emailVerificationExpires: verificationExpires
      });
    } else {
      const existing = mockStore.findUserByEmail(email);
      if (existing) {
        return res.status(400).json({ success: false, message: 'An account already exists with this email.' });
      }

      const salt = bcrypt.genSaltSync(10);
      const hashedPassword = bcrypt.hashSync(password, salt);

      createdUser = mockStore.addUser({
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        phone: phone || '',
        role: 'user', // Customer registration strictly assigns 'user'
        isVerified: false,
        emailVerificationToken: verificationToken,
        emailVerificationExpires: verificationExpires,
        addresses: []
      });
    }

    // Send verification email
    const emailResult = await emailService.sendVerificationEmail(email, verificationToken, name);

    const token = generateToken(createdUser._id || createdUser.id);

    return res.status(201).json({
      success: true,
      message: 'Account created! A verification link has been sent to your email.',
      token,
      verificationToken,
      verificationLink: emailResult.verifyUrl,
      previewUrl: emailResult.previewUrl,
      user: {
        id: createdUser._id || createdUser.id,
        name: createdUser.name,
        email: createdUser.email,
        role: createdUser.role,
        isVerified: false
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Verify email address using token
// @route   GET /api/auth/verify-email/:token
// @route   POST /api/auth/verify-email
exports.verifyEmail = async (req, res) => {
  try {
    const token = req.params.token || req.body.token;

    if (!token) {
      return res.status(400).json({ success: false, message: 'Verification token is required.' });
    }

    let user = null;

    if (global.isMongoConnected) {
      user = await User.findOne({
        emailVerificationToken: token,
        emailVerificationExpires: { $gt: Date.now() }
      });

      if (!user) {
        return res.status(400).json({
          success: false,
          message: 'Invalid or expired email verification token.'
        });
      }

      user.isVerified = true;
      user.emailVerificationToken = null;
      user.emailVerificationExpires = null;
      await user.save();
    } else {
      user = mockStore.findUserByVerificationToken(token);
      if (!user) {
        return res.status(400).json({
          success: false,
          message: 'Invalid or expired email verification token.'
        });
      }

      mockStore.updateUser(user._id || user.id, {
        isVerified: true,
        emailVerificationToken: null,
        emailVerificationExpires: null
      });
    }

    const jwtToken = generateToken(user._id || user.id);

    return res.json({
      success: true,
      message: 'Email verified successfully! Welcome to PizzaNova.',
      token: jwtToken,
      user: {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: true
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Request password reset link
// @route   POST /api/auth/forgot-password
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Please provide your account email.' });
    }

    let user = null;
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    if (global.isMongoConnected) {
      user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        return res.status(404).json({ success: false, message: 'No account found with this email address.' });
      }

      user.resetPasswordToken = resetToken;
      user.resetPasswordExpires = resetExpires;
      await user.save();
    } else {
      user = mockStore.findUserByEmail(email);
      if (!user) {
        return res.status(404).json({ success: false, message: 'No account found with this email address.' });
      }

      mockStore.updateUser(user._id || user.id, {
        resetPasswordToken: resetToken,
        resetPasswordExpires: resetExpires
      });
    }

    // Send reset email
    const emailResult = await emailService.sendPasswordResetEmail(user.email, resetToken, user.name);

    return res.json({
      success: true,
      message: 'A password reset link has been dispatched to your email.',
      resetToken,
      resetLink: emailResult.resetUrl,
      previewUrl: emailResult.previewUrl
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Reset password using token
// @route   POST /api/auth/reset-password/:token
exports.resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
    }

    let user = null;

    if (global.isMongoConnected) {
      user = await User.findOne({
        resetPasswordToken: token,
        resetPasswordExpires: { $gt: Date.now() }
      });

      if (!user) {
        return res.status(400).json({ success: false, message: 'Invalid or expired password reset link.' });
      }

      user.password = password; // Will be hashed by pre-save hook
      user.resetPasswordToken = null;
      user.resetPasswordExpires = null;
      await user.save();
    } else {
      user = mockStore.findUserByResetToken(token);
      if (!user) {
        return res.status(400).json({ success: false, message: 'Invalid or expired password reset link.' });
      }

      const salt = bcrypt.genSaltSync(10);
      const hashedPassword = bcrypt.hashSync(password, salt);

      mockStore.updateUser(user._id || user.id, {
        password: hashedPassword,
        resetPasswordToken: null,
        resetPasswordExpires: null
      });
    }

    return res.json({
      success: true,
      message: 'Password reset successfully! You can now log in with your new password.'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Customer login
// @route   POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password.' });
    }

    let user = null;
    let isMatch = false;

    if (global.isMongoConnected) {
      user = await User.findOne({ email: email.toLowerCase() }).select('+password');
      if (!user) {
        return res.status(401).json({ success: false, message: 'Invalid email or password.' });
      }
      isMatch = await user.comparePassword(password);
    } else {
      user = mockStore.findUserByEmail(email);
      if (!user) {
        return res.status(401).json({ success: false, message: 'Invalid email or password.' });
      }
      isMatch = bcrypt.compareSync(password, user.password);
    }

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = generateToken(user._id || user.id);

    return res.json({
      success: true,
      message: 'Welcome back!',
      token,
      user: {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified ?? true,
        phone: user.phone,
        addresses: user.addresses || []
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Separate Admin Login (Not accessible from customer registration)
// @route   POST /api/auth/admin/login
exports.adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Admin email and password required.' });
    }

    let user = null;
    let isMatch = false;

    if (global.isMongoConnected) {
      user = await User.findOne({ email: email.toLowerCase(), role: 'admin' }).select('+password');
      if (!user) {
        return res.status(403).json({ success: false, message: 'Access denied: Admin credentials not found.' });
      }
      isMatch = await user.comparePassword(password);
    } else {
      user = mockStore.findUserByEmail(email);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Access denied: Admin credentials not found.' });
      }
      isMatch = bcrypt.compareSync(password, user.password);
    }

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid admin credentials.' });
    }

    const token = generateToken(user._id || user.id);

    return res.json({
      success: true,
      message: 'Admin authentication successful. Welcome to Admin Portal.',
      token,
      user: {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        role: 'admin'
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
exports.getMe = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    let user = null;

    if (global.isMongoConnected) {
      user = await User.findById(userId);
    } else {
      user = mockStore.findUserById(userId);
    }

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({
      success: true,
      user: {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified ?? true,
        phone: user.phone,
        addresses: user.addresses || []
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Save user delivery address
// @route   POST /api/auth/address
exports.addAddress = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const { street, city, state, zipCode, landmark, isDefault } = req.body;

    if (!street || !city || !zipCode) {
      return res.status(400).json({ success: false, message: 'Street, city, and zip code are required.' });
    }

    const newAddress = { street, city, state: state || '', zipCode, landmark: landmark || '', isDefault: !!isDefault };

    if (global.isMongoConnected) {
      const user = await User.findById(userId);
      if (!user) return res.status(404).json({ success: false, message: 'User not found' });
      user.addresses.push(newAddress);
      await user.save();
      return res.json({ success: true, message: 'Address saved', addresses: user.addresses });
    } else {
      const user = mockStore.updateUserAddress(userId, newAddress);
      return res.json({ success: true, message: 'Address saved', addresses: user.addresses });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
