import { Request, Response } from 'express';
import prisma from '../config/prisma.js';
import { AuthRequest } from '../middleware/auth.js';
import { MonitoringStatus, Role } from '@prisma/client';

export const getAllMonitorings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { teacherId, placementId, statusFlag } = req.query;

    const where: any = {};
    if (req.user?.role === Role.TEACHER && req.user.teacherId) {
      where.teacherId = req.user.teacherId;
    } else if (teacherId) {
      where.teacherId = Number(teacherId);
    }

    if (placementId) where.placementId = Number(placementId);
    if (statusFlag) where.statusFlag = statusFlag as MonitoringStatus;

    const monitorings = await prisma.monitoring.findMany({
      where,
      include: {
        teacher: { include: { user: { select: { name: true, email: true, phone: true } } } },
        placement: {
          include: {
            student: { include: { user: { select: { name: true, email: true } } } },
            company: true,
            period: true,
          },
        },
      },
      orderBy: { date: 'desc' },
    });

    res.json({ success: true, data: monitorings });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Gagal memuat catatan monitoring.', error: error.message });
  }
};

export const createMonitoring = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || !req.user.teacherId) {
      res.status(403).json({ success: false, message: 'Hanya guru pembimbing yang dapat mencatat monitoring.' });
      return;
    }

    const { placementId, date, statusFlag, notes, followUp } = req.body;

    if (!placementId || !date || !notes) {
      res.status(400).json({ success: false, message: 'Penempatan, tanggal, dan catatan monitoring wajib diisi.' });
      return;
    }

    const attachment = req.file ? `/uploads/${req.file.filename}` : undefined;

    const monitoring = await prisma.monitoring.create({
      data: {
        placementId: Number(placementId),
        teacherId: req.user.teacherId,
        date: new Date(date),
        statusFlag: statusFlag || MonitoringStatus.NORMAL,
        notes,
        followUp: followUp || null,
        attachment,
      },
      include: {
        placement: {
          include: {
            student: { include: { user: true } },
            company: true,
          },
        },
      },
    });

    res.status(201).json({ success: true, message: 'Catatan monitoring berhasil disimpan.', data: monitoring });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Gagal membuat catatan monitoring.', error: error.message });
  }
};

export const updateMonitoring = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { date, statusFlag, notes, followUp } = req.body;
    const attachment = req.file ? `/uploads/${req.file.filename}` : undefined;

    const updated = await prisma.monitoring.update({
      where: { id: Number(id) },
      data: {
        ...(date && { date: new Date(date) }),
        ...(statusFlag && { statusFlag }),
        ...(notes && { notes }),
        ...(followUp !== undefined && { followUp }),
        ...(attachment && { attachment }),
      },
    });

    res.json({ success: true, message: 'Catatan monitoring berhasil diperbarui.', data: updated });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Gagal memperbarui monitoring.', error: error.message });
  }
};

export const deleteMonitoring = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await prisma.monitoring.delete({ where: { id: Number(id) } });
    res.json({ success: true, message: 'Catatan monitoring berhasil dihapus.' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Gagal menghapus monitoring.', error: error.message });
  }
};
