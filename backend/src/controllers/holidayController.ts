import { Response } from 'express';
import prisma from '../config/prisma.js';
import { AuthRequest } from '../middleware/auth.js';
import { Role } from '@prisma/client';

export interface HolidayItem {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
  companyId?: number | null;
  companyName?: string;
  createdAt: string;
}

const SETTING_KEY = 'system_holidays';

export const getHolidaysFromDB = async (companyId?: number): Promise<HolidayItem[]> => {
  const setting = await prisma.systemSetting.findUnique({
    where: { key: SETTING_KEY },
  });

  if (!setting || !setting.value) return [];

  try {
    const list: HolidayItem[] = JSON.parse(setting.value);
    if (!Array.isArray(list)) return [];

    if (companyId) {
      return list.filter(
        (h) => h.companyId === null || h.companyId === undefined || h.companyId === Number(companyId)
      );
    }
    return list;
  } catch {
    return [];
  }
};

/**
 * Mengambil daftar hari libur (nasional & khusus DUDI)
 */
export const getHolidays = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { companyId } = req.query;
    let targetCompanyId: number | undefined;

    if (req.user?.role === Role.COMPANY_SUPERVISOR && req.user.companySupervisorId) {
      const supervisor = await prisma.companySupervisor.findUnique({
        where: { id: req.user.companySupervisorId },
      });
      if (supervisor) targetCompanyId = supervisor.companyId;
    } else if (companyId) {
      targetCompanyId = Number(companyId);
    }

    const holidays = await getHolidaysFromDB(targetCompanyId);

    // Urutkan berdasarkan tanggal terdekat
    holidays.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    res.json({ success: true, data: holidays });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Gagal memuat daftar hari libur.', error: error.message });
  }
};

/**
 * Menambahkan hari libur baru
 */
export const createHoliday = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, date, companyId } = req.body;

    if (!name || !name.trim()) {
      res.status(400).json({ success: false, message: 'Nama/keterangan hari libur wajib diisi.' });
      return;
    }

    if (!date) {
      res.status(400).json({ success: false, message: 'Tanggal hari libur wajib diisi.' });
      return;
    }

    let resolvedCompanyId: number | null = null;
    let resolvedCompanyName = 'Semua Mitra DUDI (Libur Nasional / Sekolah)';

    if (req.user?.role === Role.COMPANY_SUPERVISOR && req.user.companySupervisorId) {
      const supervisor = await prisma.companySupervisor.findUnique({
        where: { id: req.user.companySupervisorId },
        include: { company: true },
      });
      if (supervisor?.companyId) {
        resolvedCompanyId = supervisor.companyId;
        resolvedCompanyName = supervisor.company.name;
      }
    } else if (companyId) {
      resolvedCompanyId = Number(companyId);
      const comp = await prisma.company.findUnique({ where: { id: resolvedCompanyId } });
      if (comp) resolvedCompanyName = comp.name;
    }

    const currentList = await getHolidaysFromDB();
    const formattedDate = String(date).slice(0, 10);

    const newHoliday: HolidayItem = {
      id: `hol_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      name: name.trim(),
      date: formattedDate,
      companyId: resolvedCompanyId,
      companyName: resolvedCompanyName,
      createdAt: new Date().toISOString(),
    };

    currentList.push(newHoliday);

    await prisma.systemSetting.upsert({
      where: { key: SETTING_KEY },
      update: { value: JSON.stringify(currentList) },
      create: { key: SETTING_KEY, value: JSON.stringify(currentList) },
    });

    res.json({
      success: true,
      message: `Hari libur "${name.trim()}" (${formattedDate}) berhasil ditambahkan ke kalender!`,
      data: newHoliday,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Gagal menyimpan hari libur.', error: error.message });
  }
};

/**
 * Menghapus hari libur
 */
export const deleteHoliday = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const currentList = await getHolidaysFromDB();

    const filtered = currentList.filter((h) => h.id !== id);

    await prisma.systemSetting.upsert({
      where: { key: SETTING_KEY },
      update: { value: JSON.stringify(filtered) },
      create: { key: SETTING_KEY, value: JSON.stringify(filtered) },
    });

    res.json({ success: true, message: 'Hari libur berhasil dihapus dari kalender.' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Gagal menghapus hari libur.', error: error.message });
  }
};
