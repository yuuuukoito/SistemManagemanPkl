import { Router } from 'express';
import { getAssessmentsByPlacement, saveAssessment } from '../controllers/assessmentController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/placement/:placementId', getAssessmentsByPlacement);
router.post('/', saveAssessment);

export default router;
