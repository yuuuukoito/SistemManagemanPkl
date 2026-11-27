import { Router } from 'express';
import { getHolidays, createHoliday, deleteHoliday } from '../controllers/holidayController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { Role } from '@prisma/client';

const router = Router();

router.use(authenticate);

// Semua pengguna terotentikasi (Siswa, Guru, DUDI, Admin) bisa melihat daftar hari libur
router.get('/', getHolidays);

// Hanya Super Admin, Admin PKL, dan Pembimbing DUDI yang berhak menambah atau menghapus hari libur
router.post('/', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL, Role.COMPANY_SUPERVISOR]), createHoliday);
router.delete('/:id', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL, Role.COMPANY_SUPERVISOR]), deleteHoliday);

export default router;
