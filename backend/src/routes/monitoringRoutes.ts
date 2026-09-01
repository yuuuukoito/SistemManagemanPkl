import { Router } from 'express';
import {
  getAllMonitorings,
  createMonitoring,
  updateMonitoring,
  deleteMonitoring,
} from '../controllers/monitoringController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { Role } from '@prisma/client';

const router = Router();

router.use(authenticate);

router.get('/', getAllMonitorings);
router.post('/', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL, Role.TEACHER]), createMonitoring);
router.put('/:id', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL, Role.TEACHER]), updateMonitoring);
router.delete('/:id', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL, Role.TEACHER]), deleteMonitoring);

export default router;
