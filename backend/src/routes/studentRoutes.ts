import { Router } from 'express';
import { getAllStudents, getStudentClasses, getStudentById, createStudent, updateStudent, deleteStudent, bulkImportStudents, bulkDeleteStudents } from '../controllers/studentController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { Role } from '@prisma/client';

const router = Router();

router.use(authenticate);

router.get('/', getAllStudents);
router.get('/classes', getStudentClasses);
router.get('/:id', getStudentById);

router.post('/', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]), createStudent);
router.post('/bulk-import', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]), bulkImportStudents);
router.post('/bulk-delete', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]), bulkDeleteStudents);
router.put('/:id', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]), updateStudent);
router.delete('/:id', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]), deleteStudent);

export default router;
