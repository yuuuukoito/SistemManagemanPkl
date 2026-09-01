import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { Role } from '@prisma/client';
import prisma from '../config/prisma.js';

export interface AuthRequest extends Request {
  user?: {
    id: number;
    email: string;
    username: string;
    name: string;
    role: Role;
    studentId?: number;
    teacherId?: number;
    companySupervisorId?: number;
  };
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    let token: string | undefined;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else if (req.query.token) {
      token = String(req.query.token);
    }

    if (!token) {
      res.status(401).json({ success: false, message: 'Akses ditolak. Token autentikasi tidak ditemukan.' });
      return;
    }

    const secret = process.env.JWT_SECRET || 'supersecretkey_sistem_manajemen_pkl_rpl_2026';

    const decoded = jwt.verify(token, secret) as { id: number; email: string; role: Role };

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      include: {
        studentProfile: true,
        teacherProfile: true,
        companySupervisorProfile: true,
      },
    });

    if (!user || !user.isActive) {
      res.status(401).json({ success: false, message: 'User tidak aktif atau tidak ditemukan.' });
      return;
    }

    req.user = {
      id: user.id,
      email: user.email,
      username: user.username,
      name: user.name,
      role: user.role,
      studentId: user.studentProfile?.id,
      teacherId: user.teacherProfile?.id,
      companySupervisorId: user.companySupervisorProfile?.id,
    };

    next();
  } catch (error) {
    res.status(401).json({ success: false, message: 'Token tidak valid atau kedaluwarsa.' });
  }
};

export const authorize = (allowedRoles: Role[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Tidak terautentikasi.' });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: `Akses ditolak. Hak akses Anda (${req.user.role}) tidak mencukupi untuk aksi ini.`,
      });
      return;
    }

    next();
  };
};
