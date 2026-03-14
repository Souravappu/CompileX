import express from 'express';
import passport from 'passport';
import { 
  register, 
  login, 
  verifyEmail, 
  resendOTP,
  forgotPassword, 
  resetPassword,
  getProfile,
  updateProfile,
  changePassword,
} from '../controllers/auth';
import { googleCallback } from '../controllers/googleAuth';
import { authMiddleware } from '../middleware/auth';
import '../config/passport';

const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/login', login);
router.post('/verify-email', verifyEmail);
router.post('/verify-otp', async (req, res) => {
  // Reuse verifyOTP logic
  const { verifyOTP } = await import('../services/otpService');
  const { email, code, type } = req.body;
  
  if (!email || !code || !type) {
    return res.status(400).json({ error: 'Email, code, and type are required' });
  }

  const result = await verifyOTP(email, code, type);
  
  if (!result.valid) {
    return res.status(400).json({ error: result.message });
  }

  res.json({ message: result.message });
});
router.post('/resend-otp', resendOTP);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

// Google OAuth routes (only if configured)
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
  router.get('/google/callback', passport.authenticate('google', { session: false }), googleCallback);
} else {
  // Placeholder routes that return helpful error messages
  router.get('/google', (req, res) => {
    res.status(503).json({ 
      error: 'Google OAuth is not configured',
      message: 'Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in your environment variables'
    });
  });
  router.get('/google/callback', (req, res) => {
    res.status(503).json({ 
      error: 'Google OAuth is not configured',
      message: 'Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in your environment variables'
    });
  });
}

// Protected routes
router.get('/profile', authMiddleware, getProfile);
router.put('/profile', authMiddleware, updateProfile);
router.post('/change-password', authMiddleware, changePassword);

export default router;
