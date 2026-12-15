const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const { verifyToken } = require('../middleware/auth');

// Customer Authentication
router.post('/register', authController.register);
router.post('/login', authController.login);

// Email Verification
router.get('/verify-email/:token', authController.verifyEmail);
router.post('/verify-email', authController.verifyEmail);

// Password Management
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password/:token', authController.resetPassword);

// Admin Authentication
router.post('/admin/login', authController.adminLogin);

// Protected Routes
router.get('/me', verifyToken, authController.getMe);
router.post('/address', verifyToken, authController.addAddress);

module.exports = router;
