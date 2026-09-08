import { Response } from 'express';
import prisma from '../config/prisma.js';
import { AuthRequest } from '../middleware/auth.js';

export const DEFAULT_SETTINGS = {
  checkInTime: '08:00',
  lateTolerance: '08:15',
  checkOutTime: '16:00',
};

export const getSettings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { companyId } = req.query;
    const settings = await prisma.systemSetting.findMany();
    const settingsMap: Record<string, string> = { ...DEFAULT_SETTINGS };

    settings.forEach((s) => {
      settingsMap[s.key] = s.value;
    });

    let targetCompanyId: number | null = companyId ? Number(companyId) : null;

    if (!targetCompanyId && req.user?.role === 'STUDENT' && req.user.studentId) {
      const placement = await prisma.placement.findFirst({
        where: { studentId: req.user.studentId },
        orderBy: { createdAt: 'desc' },
      });
      if (placement) targetCompanyId = placement.companyId;
    } else if (!targetCompanyId && req.user?.role === 'COMPANY_SUPERVISOR' && req.user.companySupervisorId) {
      const supervisor = await prisma.companySupervisor.findUnique({
        where: { id: req.user.companySupervisorId },
      });
      if (supervisor) targetCompanyId = supervisor.companyId;
    }

    if (targetCompanyId) {
      const company = await prisma.company.findUnique({
        where: { id: targetCompanyId },
      });

      if (company) {
        if (company.checkInTime) settingsMap.checkInTime = company.checkInTime;
        if (company.lateTolerance) settingsMap.lateTolerance = company.lateTolerance;
        if (company.checkOutTime) settingsMap.checkOutTime = company.checkOutTime;
        (settingsMap as any).companyName = company.name;
        (settingsMap as any).companyId = company.id;
      }
    }

    res.json({
      success: true,
      data: settingsMap,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Gagal memuat pengaturan sistem.', error: error.message });
  }
};

export const updateSettings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { checkInTime, lateTolerance, checkOutTime } = req.body;

    const updates: { key: string; value: string }[] = [];

    if (checkInTime) updates.push({ key: 'checkInTime', value: checkInTime });
    if (lateTolerance) updates.push({ key: 'lateTolerance', value: lateTolerance });
    if (checkOutTime) updates.push({ key: 'checkOutTime', value: checkOutTime });

    for (const item of updates) {
      await prisma.systemSetting.upsert({
        where: { key: item.key },
        update: { value: item.value },
        create: { key: item.key, value: item.value },
      });
    }

    const allSettings = await prisma.systemSetting.findMany();
    const settingsMap: Record<string, string> = { ...DEFAULT_SETTINGS };
    allSettings.forEach((s) => {
      settingsMap[s.key] = s.value;
    });

    res.json({
      success: true,
      message: 'Jadwal presensi berhasil diperbarui.',
      data: settingsMap,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Gagal memperbarui pengaturan.', error: error.message });
  }
};
