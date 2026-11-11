import { Router } from 'express';
import {
  getTodayAttendance,
  checkIn,
  checkOut,
  submitLeave,
  getAttendanceList,
} from '../controllers/attendanceController.js';
import { authenticate } from '../middleware/auth.js';
import { upload, compressImages } from '../middleware/upload.js';

const router = Router();

router.use(authenticate);

router.get('/today', getTodayAttendance);
router.post('/check-in', upload.single('attachment'), compressImages, checkIn);
router.post('/check-out', checkOut);
router.post('/leave', upload.single('attachment'), compressImages, submitLeave);
router.get('/list', getAttendanceList);

export default router;
