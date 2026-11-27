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

const DEFAULT_NATIONAL_HOLIDAYS = [
  // 2025
  { name: 'Tahun Baru 2025 Masehi', date: '2025-01-01' },
  { name: 'Isra Mi\'raj Nabi Muhammad SAW', date: '2025-01-27' },
  { name: 'Tahun Baru Imlek 2576 Kongzili', date: '2025-01-29' },
  { name: 'Hari Suci Nyepi (Tahun Baru Saka 1947)', date: '2025-03-29' },
  { name: 'Hari Raya Idul Fitri 1446 H', date: '2025-03-31' },
  { name: 'Cuti Bersama Idul Fitri 1446 H', date: '2025-04-01' },
  { name: 'Wafat Yesus Kristus', date: '2025-04-18' },
  { name: 'Hari Buruh Internasional', date: '2025-05-01' },
  { name: 'Hari Raya Waisak 2569 BE', date: '2025-05-12' },
  { name: 'Kenaikan Yesus Kristus', date: '2025-05-29' },
  { name: 'Hari Lahir Pancasila', date: '2025-06-01' },
  { name: 'Hari Raya Idul Adha 1446 H', date: '2025-06-06' },
  { name: 'Tahun Baru Islam 1447 H', date: '2025-06-27' },
  { name: 'Hari Kemerdekaan RI ke-80', date: '2025-08-17' },
  { name: 'Maulid Nabi Muhammad SAW', date: '2025-09-05' },
  { name: 'Hari Raya Natal', date: '2025-12-25' },
  // 2026
  { name: 'Tahun Baru 2026 Masehi', date: '2026-01-01' },
  { name: 'Isra Mi\'raj Nabi Muhammad SAW', date: '2026-01-16' },
  { name: 'Tahun Baru Imlek 2577 Kongzili', date: '2026-02-17' },
  { name: 'Hari Raya Idul Fitri 1447 H (Hari 1)', date: '2026-03-20' },
  { name: 'Hari Raya Idul Fitri 1447 H (Hari 2)', date: '2026-03-21' },
  { name: 'Cuti Bersama Hari Raya Idul Fitri', date: '2026-03-23' },
  { name: 'Hari Suci Nyepi (Tahun Baru Saka 1948)', date: '2026-03-24' },
  { name: 'Wafat Yesus Kristus', date: '2026-04-03' },
  { name: 'Hari Buruh Internasional', date: '2026-05-01' },
  { name: 'Kenaikan Yesus Kristus', date: '2026-05-14' },
  { name: 'Hari Raya Idul Adha 1447 H', date: '2026-05-27' },
  { name: 'Hari Raya Waisak 2570 BE', date: '2026-05-31' },
  { name: 'Hari Lahir Pancasila', date: '2026-06-01' },
  { name: 'Tahun Baru Islam 1448 H', date: '2026-06-16' },
  { name: 'Hari Kemerdekaan RI ke-81', date: '2026-08-17' },
  { name: 'Maulid Nabi Muhammad SAW', date: '2026-08-25' },
  { name: 'Hari Raya Natal', date: '2026-12-25' },
];

/**
 * Tarik dan simpan seluruh hari libur nasional Indonesia otomatis (1-klik)
 */
export const syncNationalHolidays = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const currentList = await getHolidaysFromDB();
    const existingDates = new Set(
      currentList
        .filter((h) => h.companyId === null || h.companyId === undefined)
        .map((h) => h.date)
    );

    let addedCount = 0;
    DEFAULT_NATIONAL_HOLIDAYS.forEach((item) => {
      if (!existingDates.has(item.date)) {
        currentList.push({
          id: `hol_nat_${item.date}_${Math.random().toString(36).substr(2, 4)}`,
          name: item.name,
          date: item.date,
          companyId: null,
          companyName: 'Semua DUDI (Libur Nasional)',
          createdAt: new Date().toISOString(),
        });
        existingDates.add(item.date);
        addedCount++;
      }
    });

    await prisma.systemSetting.upsert({
      where: { key: SETTING_KEY },
      update: { value: JSON.stringify(currentList) },
      create: { key: SETTING_KEY, value: JSON.stringify(currentList) },
    });

    res.json({
      success: true,
      message: `Berhasil menambahkan ${addedCount} tanggal merah libur nasional ke kalender!`,
      data: currentList,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Gagal menyinkronkan libur nasional.', error: error.message });
  }
};
