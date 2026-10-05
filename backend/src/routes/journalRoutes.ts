import { Router } from 'express';
import {
  getAllJournals,
  getJournalById,
  createJournal,
  updateJournal,
  reviewJournal,
  addJournalComment,
  deleteJournalAttachment,
  deleteJournal,
} from '../controllers/journalController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { upload, compressImages } from '../middleware/upload.js';
import { Role } from '@prisma/client';

const router = Router();

router.use(authenticate);

router.get('/', getAllJournals);
router.get('/:id', getJournalById);
router.post('/', upload.array('attachments', 5), compressImages, createJournal);
router.put('/:id', upload.array('attachments', 5), compressImages, updateJournal);
router.patch('/:id/review', authorize([Role.SUPER_ADMIN, Role.ADMIN_PKL, Role.TEACHER, Role.COMPANY_SUPERVISOR]), reviewJournal);
router.post('/:id/comments', addJournalComment);
router.delete('/attachments/:attachmentId', deleteJournalAttachment);
router.delete('/:id', deleteJournal);

export default router;
