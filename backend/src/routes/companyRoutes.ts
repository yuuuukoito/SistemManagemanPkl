import { Router } from 'express';
import { getAllCompanies, getCompanyById, createCompany, updateCompany, deleteCompany, createCompanySupervisor, bulkImportCompanies, bulkDeleteCompanies } from '../controllers/companyController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { Role } from '@prisma/client';

const router = Router();

router.use(authenticate);

router.get('/', getAllCompanies);
router.get('/:id', getCompanyById);

router.post('/', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]), createCompany);
router.post('/bulk-import', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]), bulkImportCompanies);
router.post('/bulk-delete', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]), bulkDeleteCompanies);
router.put('/:id', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL, Role.COMPANY_SUPERVISOR]), updateCompany);
router.delete('/:id', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]), deleteCompany);

router.post('/supervisors', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]), createCompanySupervisor);

export default router;
