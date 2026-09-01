import { Router } from 'express';
import { getRecapData, generateStudentPdfReport } from '../controllers/reportController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/recap', getRecapData);
router.get('/pdf/:placementId', generateStudentPdfReport);

export default router;
