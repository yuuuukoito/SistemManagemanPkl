import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/settingController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { Role } from '@prisma/client';

const router = Router();

router.use(authenticate);

router.get('/', getSettings);
router.post('/', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]), updateSettings);

export default router;
