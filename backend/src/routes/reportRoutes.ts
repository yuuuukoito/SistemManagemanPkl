import { Router } from 'express';
import { getRecapData, generateStudentPdfReport, exportRecapExcel } from '../controllers/reportController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/recap', getRecapData);
router.get('/excel', exportRecapExcel);
router.get('/pdf/:placementId', generateStudentPdfReport);

export default router;
