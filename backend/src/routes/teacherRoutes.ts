import { Router } from 'express';
import { getAllTeachers, getTeacherById, createTeacher, updateTeacher, deleteTeacher, bulkImportTeachers, bulkDeleteTeachers } from '../controllers/teacherController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { Role } from '@prisma/client';

const router = Router();

router.use(authenticate);

router.get('/', getAllTeachers);
router.get('/:id', getTeacherById);

router.post('/', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]), createTeacher);
router.post('/bulk-import', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]), bulkImportTeachers);
router.post('/bulk-delete', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]), bulkDeleteTeachers);
router.put('/:id', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]), updateTeacher);
router.delete('/:id', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]), deleteTeacher);

export default router;
