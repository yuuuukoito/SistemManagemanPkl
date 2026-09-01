import { Router } from 'express';
import { getAllTeachers, getTeacherById, createTeacher, updateTeacher, deleteTeacher } from '../controllers/teacherController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { Role } from '@prisma/client';

const router = Router();

router.use(authenticate);

router.get('/', getAllTeachers);
router.get('/:id', getTeacherById);

router.post('/', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]), createTeacher);
router.put('/:id', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]), updateTeacher);
router.delete('/:id', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]), deleteTeacher);

export default router;
