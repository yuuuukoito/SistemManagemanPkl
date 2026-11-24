import { Router } from 'express';
import {
  getAssessmentsByPlacement,
  saveAssessment,
  getGlobalRubricTemplate,
  saveGlobalRubricTemplate,
} from '../controllers/assessmentController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { Role } from '@prisma/client';

const router = Router();

router.use(authenticate);

router.get('/rubric-template', getGlobalRubricTemplate);
router.post('/rubric-template', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL]), saveGlobalRubricTemplate);
router.get('/placement/:placementId', getAssessmentsByPlacement);
router.post('/', saveAssessment);

export default router;
