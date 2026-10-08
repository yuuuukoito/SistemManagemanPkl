import { Router } from 'express';
import { getAllUsers, createUser, updateUser, resetPassword, toggleUserStatus, deleteUser } from '../controllers/userController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { Role } from '@prisma/client';

const router = Router();

router.use(authenticate);
router.use(authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]));

router.get('/', getAllUsers);
router.post('/', createUser);
router.put('/:id', updateUser);
router.put('/:id/reset-password', resetPassword);
router.patch('/:id/toggle-status', toggleUserStatus);
router.delete('/:id', deleteUser);

export default router;

