import { Router } from 'express';
import {
  getHolidays,
  createHoliday,
  deleteHoliday,
  syncNationalHolidays,
} from '../controllers/holidayController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { Role } from '@prisma/client';

const router = Router();

router.use(authenticate);

// Semua pengguna terotentikasi (Siswa, Guru, DUDI, Admin) bisa melihat daftar hari libur
router.get('/', getHolidays);

// Sinkronisasi seluruh hari libur nasional resmi (1-klik)
router.post('/sync-national', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]), syncNationalHolidays);

// Menambah & menghapus hari libur
router.post('/', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL, Role.COMPANY_SUPERVISOR]), createHoliday);
router.delete('/:id', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL, Role.COMPANY_SUPERVISOR]), deleteHoliday);

export default router;
