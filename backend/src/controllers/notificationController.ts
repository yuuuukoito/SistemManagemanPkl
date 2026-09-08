import { Response } from 'express';
import prisma from '../config/prisma.js';
import { AuthRequest } from '../middleware/auth.js';

export const getMyNotifications = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Tidak terautentikasi.' });
      return;
    }

    const notifications = await prisma.notification.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    const unreadCount = await prisma.notification.count({
      where: { userId: req.user.id, isRead: false },
    });

    res.json({
      success: true,
      data: {
        notifications,
        unreadCount,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Gagal memuat notifikasi.', error: error.message });
  }
};

export const markAsRead = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    if (id === 'all') {
      if (req.user) {
        await prisma.notification.updateMany({
          where: { userId: req.user.id, isRead: false },
          data: { isRead: true },
        });
      }
      res.json({ success: true, message: 'Semua notifikasi ditandai sudah dibaca.' });
      return;
    }

    const notif = await prisma.notification.update({
      where: { id: Number(id) },
      data: { isRead: true },
    });

    res.json({ success: true, data: notif });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Gagal memperbarui status notifikasi.', error: error.message });
  }
};

export const deleteNotification = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Tidak terautentikasi.' });
      return;
    }

    const { id } = req.params;

    if (id === 'all') {
      await prisma.notification.deleteMany({
        where: { userId: req.user.id },
      });
      res.json({ success: true, message: 'Semua notifikasi berhasil dihapus.' });
      return;
    }

    await prisma.notification.deleteMany({
      where: {
        id: Number(id),
        userId: req.user.id,
      },
    });

    res.json({ success: true, message: 'Notifikasi berhasil dihapus.' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Gagal menghapus notifikasi.', error: error.message });
  }
};
