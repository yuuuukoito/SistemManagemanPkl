import { Router } from 'express';
import { login, getMe, updateProfile, getDemoAccounts, getAdminContact } from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.post('/login', loginLimiter, login);
router.get('/me', authenticate, getMe);
router.put('/profile', authenticate, updateProfile);
router.get('/admin-contact', getAdminContact);
router.get('/demo-accounts', getDemoAccounts);

export default router;

