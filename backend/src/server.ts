import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

import { apiGeneralLimiter } from './middleware/rateLimiter.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import teacherRoutes from './routes/teacherRoutes.js';
import companyRoutes from './routes/companyRoutes.js';
import placementRoutes from './routes/placementRoutes.js';
import attendanceRoutes from './routes/attendanceRoutes.js';
import journalRoutes from './routes/journalRoutes.js';
import monitoringRoutes from './routes/monitoringRoutes.js';
import assessmentRoutes from './routes/assessmentRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import settingRoutes from './routes/settingRoutes.js';
import holidayRoutes from './routes/holidayRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Ensure upload directory exists
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Security Headers with Helmet
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// Middleware
app.use(cors({
  origin: true, // Allow request origin dynamically (supports localhost, 127.0.0.1, and Network IPs like 192.168.x.x)
  credentials: true,
  maxAge: 86400, // Preflight OPTIONS response caching (24 hours)
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Apply General Rate Limiter to protect all /api routes
app.use('/api', apiGeneralLimiter);

// Serve uploaded static files
app.use('/uploads', express.static(uploadDir));

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'OK',
    message: 'Sistem Manajemen PKL Siswa API Server is running smoothly 🚀',
    timestamp: new Date(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/placements', placementRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/journals', journalRoutes);
app.use('/api/monitoring', monitoringRoutes);
app.use('/api/assessments', assessmentRoutes);
app.use('/api/evaluations', assessmentRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/settings', settingRoutes);
app.use('/api/holidays', holidayRoutes);

// Global Error Handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`\n======================================================`);
  console.log(`🚀 Sistem Manajemen PKL API Server running on port ${PORT}`);
  console.log(`🌐 Base URL: http://127.0.0.1:${PORT}/api`);
  console.log(`📁 Uploads : http://127.0.0.1:${PORT}/uploads`);
  console.log(`======================================================\n`);
});
