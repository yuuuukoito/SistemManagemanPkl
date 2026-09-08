import { Router } from 'express';
import {
  getAllPeriods,
  createPeriod,
  updatePeriod,
  getAllPlacements,
  createPlacement,
  updatePlacement,
  deletePlacement,
  bulkDeletePlacements,
} from '../controllers/placementController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { Role } from '@prisma/client';

const router = Router();

router.use(authenticate);

// Periods
router.get('/periods', getAllPeriods);
router.post('/periods', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]), createPeriod);
router.put('/periods/:id', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]), updatePeriod);

// Placements
router.get('/', getAllPlacements);
router.post('/', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]), createPlacement);
router.post('/bulk-delete', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]), bulkDeletePlacements);
router.put('/:id', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]), updatePlacement);
router.delete('/:id', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]), deletePlacement);

export default router;
