import express from 'express';
import {
  register,
  login,
  getMe,
  sendOtp,
  verifyOtp,
  googleAuth,
  facebookAuth,
  updateProfile,
  authenticateToken
} from '../controllers/authController.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/send-otp', sendOtp);
router.post('/verify-otp', verifyOtp);
router.post('/google', googleAuth);
router.post('/facebook', facebookAuth);
router.get('/me', authenticateToken, getMe);
router.put('/profile', authenticateToken, updateProfile);

export default router;
