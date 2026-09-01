import { Router } from 'express';
import { getAllStudents, getStudentById, createStudent, updateStudent, deleteStudent } from '../controllers/studentController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { Role } from '@prisma/client';

const router = Router();

router.use(authenticate);

router.get('/', getAllStudents);
router.get('/:id', getStudentById);

router.post('/', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]), createStudent);
router.put('/:id', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]), updateStudent);
router.delete('/:id', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]), deleteStudent);

export default router;
