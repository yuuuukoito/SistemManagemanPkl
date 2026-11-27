import { Response } from 'express';
import prisma from '../config/prisma.js';
import { AuthRequest } from '../middleware/auth.js';
import { AttendanceStatus } from '@prisma/client';

export const getTodayDateObj = (inputDate?: Date | string) => {
  const d = inputDate ? new Date(inputDate) : new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const dateStr = `${year}-${month}-${day}`;
  const dateObj = new Date(`${dateStr}T00:00:00.000Z`);
  const nextDate = new Date(`${dateStr}T00:00:00.000Z`);
  nextDate.setUTCDate(nextDate.getUTCDate() + 1);
  return { dateStr, dateObj, nextDate, now: d };
};

const getStudentPlacement = async (studentId: number) => {
  let placement = await prisma.placement.findFirst({
    where: {
      studentId,
      status: { in: ['BERJALAN', 'DISETUJUI', 'PENGAJUAN'] },
    },
    include: { company: true },
    orderBy: { createdAt: 'desc' },
  });

  if (!placement) {
    placement = await prisma.placement.findFirst({
      where: { studentId },
      include: { company: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  return placement;
};

// Ambil konfigurasi lokasi kantor DUDI siswa dan radius geofence
const getCompanyGeofence = async (companyId?: number) => {
  const settings = await prisma.systemSetting.findMany();
  const map: Record<string, string> = {};
  settings.forEach((s) => {
    map[s.key] = s.value;
  });

  let targetLat = -7.782914;
  let targetLng = 110.37521;
  let radiusMeters = 50;

  if (map['latitude']) targetLat = parseFloat(map['latitude']);
  if (map['longitude']) targetLng = parseFloat(map['longitude']);
  if (map['radiusMeters']) radiusMeters = parseInt(map['radiusMeters'], 10);

  if (companyId) {
    const cPrefix = `company_${companyId}_`;
    if (map[`${cPrefix}latitude`]) targetLat = parseFloat(map[`${cPrefix}latitude`]);
    if (map[`${cPrefix}longitude`]) targetLng = parseFloat(map[`${cPrefix}longitude`]);
    if (map[`${cPrefix}radiusMeters`]) radiusMeters = parseInt(map[`${cPrefix}radiusMeters`], 10);
  }

  return { targetLat, targetLng, radiusMeters };
};

// Hitung jarak nyata antara dua koordinat GPS menggunakan Haversine Formula (dalam satuan meter)
const calculateHaversineDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371e3; // Radius bumi dalam meter
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// Helper function to send notifications for attendance actions
const notifyAttendanceRecipients = async (
  studentUserId: number,
  studentName: string,
  placement: any,
  studentTitle: string,
  studentMessage: string,
  studentType: 'SUCCESS' | 'INFO' | 'WARNING' | 'ERROR',
  supervisorTitle: string,
  supervisorMessage: string
) => {
  try {
    // 1. Send confirmation notification to the student
    await prisma.notification.create({
      data: {
        userId: studentUserId,
        title: studentTitle,
        message: studentMessage,
        type: studentType,
        link: '/siswa/absensi',
      },
    });

    // 2. Collect recipient user IDs: ONLY teacher & DUDI supervisor assigned to placement
    const recipientUserIds = new Set<number>();

    // Guru pembimbing penempatan
    if (placement?.teacherId) {
      const teacher = await prisma.teacher.findUnique({ where: { id: placement.teacherId } });
      if (teacher) recipientUserIds.add(teacher.userId);
    }

    // Pembimbing DUDI / Perusahaan penempatan (Kirim ke supervisor spesifik dan seluruh mentor di perusahaan tersebut)
    if (placement?.companySupervisorId) {
      const supervisor = await prisma.companySupervisor.findUnique({ where: { id: placement.companySupervisorId } });
      if (supervisor) recipientUserIds.add(supervisor.userId);
    }
    if (placement?.companyId) {
      const supervisors = await prisma.companySupervisor.findMany({
        where: { companyId: placement.companyId },
        select: { userId: true },
      });
      supervisors.forEach((s) => recipientUserIds.add(s.userId));
    }

    // Exclude student ID from supervisor list
    recipientUserIds.delete(studentUserId);

    const recipientUsers = await prisma.user.findMany({
      where: { id: { in: Array.from(recipientUserIds) } },
      select: { id: true, role: true },
    });
    const roleMap = new Map<number, string>(recipientUsers.map((u) => [u.id, u.role]));

    const supervisorNotifs = Array.from(recipientUserIds).map((userId) => {
      const userRole = roleMap.get(userId);
      const link = userRole === 'COMPANY_SUPERVISOR' ? '/industri/absensi' : '/guru/absensi';
      return {
        userId,
        title: supervisorTitle,
        message: supervisorMessage,
        type: 'INFO' as const,
        link,
      };
    });

    if (supervisorNotifs.length > 0) {
      await prisma.notification.createMany({
        data: supervisorNotifs,
      });
    }
  } catch (err) {
    console.error('Failed to send attendance notification:', err);
  }
};

const DAY_MAP_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

/**
 * Sinkronisasi otomatis status ALPA untuk siswa yang tidak hadir pada hari kerja di masa lalu
 * Memperhatikan hari kerja DUDI (5 hari / 6 hari) dan hari libur (nasional / khusus DUDI)
 */
export const syncStudentAlpa = async (studentId: number): Promise<void> => {
  try {
    const placement = await prisma.placement.findFirst({
      where: {
        studentId,
        status: { in: ['BERJALAN', 'DISETUJUI'] },
      },
      include: {
        company: true,
        period: true,
      },
    });

    if (!placement) return;

    // Menentukan tanggal mulai PKL
    const rawStartDate = placement.startDate || placement.period?.startDate || placement.createdAt;
    const startYMD = new Date(rawStartDate).toISOString().slice(0, 10);
    const start = new Date(`${startYMD}T00:00:00.000Z`);

    // Menentukan batas tanggal pengecekan
    const now = new Date();
    const checkOutTimeStr = placement.company?.checkOutTime || '16:00';
    const [coHour, coMin] = checkOutTimeStr.split(':').map(Number);
    const isPastCheckOut = (now.getHours() > coHour) || (now.getHours() === coHour && now.getMinutes() >= coMin);

    const maxDate = new Date();
    // Jika belum lewat jam pulang hari ini, batas maksimal pemeriksaan adalah hari kemarin
    if (!isPastCheckOut) {
      maxDate.setDate(maxDate.getDate() - 1);
    }
    const maxYMD = maxDate.toISOString().slice(0, 10);
    const end = new Date(`${maxYMD}T00:00:00.000Z`);

    if (start > end) return; // Belum mulai PKL atau tanggal belum lewat

    // Ambil setting hari kerja dan hari libur
    const settings = await prisma.systemSetting.findMany({
      where: {
        key: {
          in: [
            `company_${placement.companyId}_workDays`,
            'workDays',
            'system_holidays',
          ],
        },
      },
    });

    let workDays = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];
    const compWd = settings.find((s) => s.key === `company_${placement.companyId}_workDays`);
    const globWd = settings.find((s) => s.key === 'workDays');
    if (compWd?.value) workDays = compWd.value.split(',');
    else if (globWd?.value) workDays = globWd.value.split(',');

    // Ambil daftar libur nasional / libur khusus DUDI
    const holSetting = settings.find((s) => s.key === 'system_holidays');
    const holidayDates = new Set<string>();
    if (holSetting?.value) {
      try {
        const holidays = JSON.parse(holSetting.value);
        if (Array.isArray(holidays)) {
          holidays.forEach((h: any) => {
            if (h.companyId === null || h.companyId === undefined || h.companyId === placement.companyId) {
              const hDate = String(h.date).slice(0, 10);
              holidayDates.add(hDate);
            }
          });
        }
      } catch {}
    }

    // Ambil seluruh presensi yang sudah ada untuk siswa ini
    const existing = await prisma.attendance.findMany({
      where: { studentId },
      select: { date: true },
    });
    const existingDates = new Set<string>();
    existing.forEach((a) => {
      const dStr = new Date(a.date).toISOString().slice(0, 10);
      existingDates.add(dStr);
    });

    // Loop hari demi hari dari start sampai end
    const curr = new Date(start.getTime());
    const toCreate: any[] = [];

    while (curr <= end) {
      const currYMD = curr.toISOString().slice(0, 10);
      const dayName = DAY_MAP_ID[curr.getUTCDay()];

      // 1. Lewati jika bukan hari kerja DUDI (misal Sabtu / Minggu)
      if (workDays.includes(dayName)) {
        // 2. Lewati jika tanggal merah / hari libur DUDI
        if (!holidayDates.has(currYMD)) {
          // 3. Lewati jika siswa sudah ada catatan presensi (Hadir/Terlambat/Izin/Sakit/Alpa)
          if (!existingDates.has(currYMD)) {
            toCreate.push({
              studentId,
              placementId: placement.id,
              date: new Date(`${currYMD}T00:00:00.000Z`),
              status: AttendanceStatus.ALPA,
              notes: 'Tanpa Keterangan (Alpa Otomatis)',
            });
            existingDates.add(currYMD);
          }
        }
      }

      // Maju 1 hari
      curr.setUTCDate(curr.getUTCDate() + 1);
    }

    if (toCreate.length > 0) {
      for (const item of toCreate) {
        await prisma.attendance.create({ data: item });
      }
    }
  } catch (err) {
    console.error('Error syncing student alpa:', err);
  }
};

export const syncAllActiveStudentsAlpa = async (): Promise<void> => {
  try {
    const placements = await prisma.placement.findMany({
      where: {
        status: { in: ['BERJALAN', 'DISETUJUI'] },
      },
      select: { studentId: true },
    });

    for (const p of placements) {
      await syncStudentAlpa(p.studentId);
    }
  } catch (err) {
    console.error('Error syncing all students alpa:', err);
  }
};

// Helper function to reliably fetch today's attendance record for a student
const getTodayAttendanceRecord = async (studentId: number) => {
  const { dateStr, dateObj, nextDate } = getTodayDateObj();

  // Query strictly within today's UTC midnight date bounds (prevents timezone leakage)
  let record = await prisma.attendance.findFirst({
    where: {
      studentId,
      date: {
        gte: dateObj,
        lt: nextDate,
      },
    },
    orderBy: { id: 'desc' },
  });

  // Extra guard: Ensure returned record actually matches today's YYYY-MM-DD
  if (record) {
    const recDate = new Date(record.date);
    const recUtcYMD = `${recDate.getUTCFullYear()}-${String(recDate.getUTCMonth() + 1).padStart(2, '0')}-${String(recDate.getUTCDate()).padStart(2, '0')}`;
    const recLocalYMD = `${recDate.getFullYear()}-${String(recDate.getMonth() + 1).padStart(2, '0')}-${String(recDate.getDate()).padStart(2, '0')}`;
    if (recUtcYMD !== dateStr && recLocalYMD !== dateStr) {
      record = null;
    }
  }

  return record;
};

// Get today's attendance status for student
export const getTodayAttendance = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || !req.user.studentId) {
      res.status(400).json({ success: false, message: 'Hanya siswa yang dapat mengakses kehadiran pribadi.' });
      return;
    }

    // Auto-sync ALPA jika ada hari kerja di masa lalu yang terlewat
    await syncStudentAlpa(req.user.studentId);

    const attendance = await getTodayAttendanceRecord(req.user.studentId);
    const placement = await getStudentPlacement(req.user.studentId);
    const geofence = await getCompanyGeofence(placement?.companyId);

    res.json({
      success: true,
      data: attendance,
      placement: placement
        ? {
            id: placement.id,
            companyId: placement.companyId,
            companyName: placement.company.name,
            companyAddress: placement.company.address,
            division: placement.division,
            targetLatitude: geofence.targetLat,
            targetLongitude: geofence.targetLng,
            radiusMeters: geofence.radiusMeters,
          }
        : null,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Gagal mengambil status kehadiran hari ini.', error: error.message });
  }
};

// Check-in or mark presence
export const checkIn = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || !req.user.studentId) {
      res.status(400).json({ success: false, message: 'Hanya akun siswa yang dapat melakukan absensi.' });
      return;
    }

    const { latitude, longitude, notes } = req.body;
    const file = req.file;
    const attachmentPath = file ? `/uploads/${file.filename}` : undefined;

    const placement = await getStudentPlacement(req.user.studentId);
    if (!placement) {
      res.status(400).json({ success: false, message: 'Anda belum memiliki penempatan PKL aktif.' });
      return;
    }

    const { dateObj, now } = getTodayDateObj();
    const existing = await getTodayAttendanceRecord(req.user.studentId);

    // Rule 1: If student already submitted leave (IZIN/SAKIT) today, block check-in
    if (existing && (existing.status === AttendanceStatus.IZIN || existing.status === AttendanceStatus.SAKIT)) {
      res.status(400).json({
        success: false,
        message: `Status kehadiran Anda hari ini adalah "${existing.status}". Anda tidak dapat melakukan absen masuk karena telah tercatat izin/sakit.`,
      });
      return;
    }

    // Rule 2: If student already checked in today, block repeated check-in
    if (existing && existing.checkInTime) {
      res.status(400).json({ success: false, message: 'Anda sudah melakukan absen masuk hari ini, tidak dapat absen masuk kembali.' });
      return;
    }

    // Validasi Foto Wajah Langsung (Wajib Ada)
    if (!file && !attachmentPath) {
      res.status(400).json({
        success: false,
        message: 'Presensi ditolak. Wajib menyertakan foto wajah langsung dari kamera.',
      });
      return;
    }

    // Validasi Wilayah Geofence Radius Kantor DUDI
    const geofence = await getCompanyGeofence(placement.companyId);
    if (latitude && longitude) {
      const dist = calculateHaversineDistance(
        parseFloat(latitude),
        parseFloat(longitude),
        geofence.targetLat,
        geofence.targetLng
      );
      const allowedRadius = geofence.radiusMeters + 25; // Toleransi 25m untuk deviasi GPS perangkat mobile
      if (dist > allowedRadius) {
        const distText = dist >= 1000 ? `${(dist / 1000).toFixed(1)} km` : `${Math.round(dist)} meter`;
        res.status(400).json({
          success: false,
          message: `Presensi ditolak. Anda berada di luar area kantor mitra DUDI (${distText}). Batas radius maksimal adalah ${geofence.radiusMeters} meter.`,
        });
        return;
      }
    }

    // Fetch late tolerance: check company schedule first, then system settings, fallback to '08:15'
    let tolValue = placement?.company?.lateTolerance;
    if (!tolValue) {
      const tolSetting = await prisma.systemSetting.findUnique({ where: { key: 'lateTolerance' } });
      tolValue = tolSetting?.value || '08:15';
    }
    const [targetH, targetM] = tolValue.split(':').map((v) => Number(v) || 0);

    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    let status: AttendanceStatus = AttendanceStatus.HADIR;
    if (currentHour > targetH || (currentHour === targetH && currentMinute > targetM)) {
      status = AttendanceStatus.TERLAMBAT;
    }

    let record;
    if (existing) {
      record = await prisma.attendance.update({
        where: { id: existing.id },
        data: {
          checkInTime: now,
          status,
          notes: notes || existing.notes || 'Absen Masuk Web PKL',
          attachment: attachmentPath || existing.attachment,
          latitude: latitude ? parseFloat(latitude) : existing.latitude,
          longitude: longitude ? parseFloat(longitude) : existing.longitude,
        },
      });
    } else {
      record = await prisma.attendance.create({
        data: {
          placementId: placement.id,
          studentId: req.user.studentId,
          date: dateObj,
          checkInTime: now,
          status,
          notes: notes || 'Absen Masuk Web PKL',
          attachment: attachmentPath || null,
          latitude: latitude ? parseFloat(latitude) : null,
          longitude: longitude ? parseFloat(longitude) : null,
        },
      });
    }

    const { dateStr } = getTodayDateObj();
    const statusText = status === AttendanceStatus.TERLAMBAT ? 'Terlambat' : 'Tepat Waktu';
    await notifyAttendanceRecipients(
      req.user.id,
      req.user.name || 'Siswa',
      placement,
      `Absen Masuk Berhasil (${statusText})`,
      `Absen masuk Anda pada tanggal ${dateStr} berhasil dicatat (${statusText}).`,
      status === AttendanceStatus.TERLAMBAT ? 'WARNING' : 'SUCCESS',
      'Absensi Siswa Masuk',
      `${req.user.name || 'Siswa'} telah melakukan absen masuk (${statusText}).`
    );

    res.json({
      success: true,
      message: `Absen masuk berhasil (${status === AttendanceStatus.TERLAMBAT ? 'Terlambat' : 'Tepat Waktu'}).`,
      data: record,
    });
  } catch (error: any) {
    console.error('Check-in error:', error);
    res.status(400).json({ success: false, message: error.message || 'Gagal melakukan absen masuk.' });
  }
};

// Check-out
export const checkOut = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || !req.user.studentId) {
      res.status(400).json({ success: false, message: 'Hanya akun siswa yang dapat melakukan absensi.' });
      return;
    }

    const placement = await getStudentPlacement(req.user.studentId);
    if (!placement) {
      res.status(400).json({ success: false, message: 'Anda belum memiliki penempatan PKL aktif.' });
      return;
    }

    const { now } = getTodayDateObj();

    // Check-out is strictly only opened starting from 11:00 AM (pukul 11)
    if (now.getHours() < 11) {
      res.status(400).json({ success: false, message: 'Absen pulang hanya dapat dilakukan mulai pukul 11:00 WIB.' });
      return;
    }

    const attendance = await getTodayAttendanceRecord(req.user.studentId);

    // Rule 1: If student is on IZIN/SAKIT today, block check-out
    if (attendance && (attendance.status === AttendanceStatus.IZIN || attendance.status === AttendanceStatus.SAKIT)) {
      res.status(400).json({
        success: false,
        message: `Status kehadiran Anda hari ini adalah "${attendance.status}". Anda tidak dapat melakukan absen pulang karena tercatat izin/sakit.`,
      });
      return;
    }

    // Rule 2: Absen pulang requires student to have checked in first
    if (!attendance || !attendance.checkInTime) {
      res.status(400).json({
        success: false,
        message: 'Anda belum melakukan absen masuk hari ini. Absen pulang hanya dapat dilakukan setelah absen masuk.',
      });
      return;
    }

    if (attendance.checkOutTime) {
      res.status(400).json({ success: false, message: 'Anda sudah melakukan absen pulang hari ini.' });
      return;
    }

    // Validasi Wilayah Geofence Radius Kantor DUDI untuk Absen Pulang
    const { latitude, longitude } = req.body || {};
    const geofence = await getCompanyGeofence(placement.companyId);
    if (latitude && longitude) {
      const dist = calculateHaversineDistance(
        parseFloat(latitude),
        parseFloat(longitude),
        geofence.targetLat,
        geofence.targetLng
      );
      const allowedRadius = geofence.radiusMeters + 25;
      if (dist > allowedRadius) {
        const distText = dist >= 1000 ? `${(dist / 1000).toFixed(1)} km` : `${Math.round(dist)} meter`;
        res.status(400).json({
          success: false,
          message: `Absen pulang ditolak. Anda berada di luar area kantor mitra DUDI (${distText}). Batas radius maksimal adalah ${geofence.radiusMeters} meter.`,
        });
        return;
      }
    }

    const updated = await prisma.attendance.update({
      where: { id: attendance.id },
      data: {
        checkOutTime: now,
      },
    });

    const { dateStr } = getTodayDateObj();
    await notifyAttendanceRecipients(
      req.user.id,
      req.user.name || 'Siswa',
      placement,
      'Absen Pulang Berhasil',
      `Absen pulang Anda pada tanggal ${dateStr} berhasil dicatat.`,
      'SUCCESS',
      'Absensi Siswa Pulang',
      `${req.user.name || 'Siswa'} telah melakukan absen pulang.`
    );

    res.json({
      success: true,
      message: 'Absen pulang berhasil dicatat.',
      data: updated,
    });
  } catch (error: any) {
    console.error('Check-out error:', error);
    res.status(400).json({ success: false, message: error.message || 'Gagal melakukan absen pulang.' });
  }
};

// Request Permission / Sick Leave
export const submitLeave = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || !req.user.studentId) {
      res.status(400).json({ success: false, message: 'Hanya akun siswa yang dapat mengajukan izin/sakit.' });
      return;
    }

    const { date, startDate: reqStartDate, endDate: reqEndDate, status, notes } = req.body;
    const file = req.file;

    if (!status || !['IZIN', 'SAKIT'].includes(status)) {
      res.status(400).json({ success: false, message: 'Status izin (IZIN/SAKIT) wajib diisi.' });
      return;
    }

    const placement = await getStudentPlacement(req.user.studentId);
    if (!placement) {
      res.status(400).json({ success: false, message: 'Anda belum memiliki penempatan PKL aktif.' });
      return;
    }

    const startStr = reqStartDate || date || new Date().toISOString().split('T')[0];
    const endStr = reqEndDate || startStr;

    const [sY, sM, sD] = startStr.split('-').map(Number);
    const [eY, eM, eD] = endStr.split('-').map(Number);

    const start = new Date(sY, sM - 1, sD);
    const end = new Date(eY, eM - 1, eD);

    const validStart = start <= end ? start : end;
    const validEnd = start <= end ? end : start;

    const attachmentPath = file ? `/uploads/${file.filename}` : null;
    const records = [];

    const cur = new Date(validStart.getFullYear(), validStart.getMonth(), validStart.getDate());
    const last = new Date(validEnd.getFullYear(), validEnd.getMonth(), validEnd.getDate());

    // 1. PRE-FLIGHT VALIDATION: Pastikan tidak ada tanggal dalam rentang izin yang sudah tercatat HADIR/TERLAMBAT
    // Siswa yang sudah hadir tidak boleh mengajukan izin/sakit di hari yang sama, dan presensi hadir tidak boleh hilang!
    const checkCur = new Date(validStart.getFullYear(), validStart.getMonth(), validStart.getDate());
    let checkCount = 0;
    while (checkCur <= last && checkCount < 30) {
      const year = checkCur.getFullYear();
      const month = String(checkCur.getMonth() + 1).padStart(2, '0');
      const day = String(checkCur.getDate()).padStart(2, '0');
      const curDateStr = `${year}-${month}-${day}`;
      const dayStart = new Date(`${curDateStr}T00:00:00.000Z`);
      const dayEnd = new Date(`${curDateStr}T00:00:00.000Z`);
      dayEnd.setUTCDate(dayEnd.getUTCDate() + 1);

      const existingRecord = await prisma.attendance.findFirst({
        where: {
          studentId: req.user.studentId,
          date: {
            gte: dayStart,
            lt: dayEnd,
          },
        },
      });

      if (existingRecord) {
        // Jika sudah memiliki checkInTime atau berstatus HADIR / TERLAMBAT, tolak pengajuan!
        if (
          existingRecord.checkInTime ||
          existingRecord.status === AttendanceStatus.HADIR ||
          existingRecord.status === AttendanceStatus.TERLAMBAT
        ) {
          const dateFormatted = `${String(checkCur.getDate()).padStart(2, '0')}/${String(checkCur.getMonth() + 1).padStart(2, '0')}/${checkCur.getFullYear()}`;
          res.status(400).json({
            success: false,
            message: `Pengajuan ${status} ditolak. Anda sudah melakukan presensi kehadiran (${existingRecord.status}) pada tanggal ${dateFormatted}. Presensi hadir tidak dapat diganti dengan izin/sakit.`,
          });
          return;
        }
      }

      checkCur.setDate(checkCur.getDate() + 1);
      checkCount++;
    }

    let count = 0;
    while (cur <= last && count < 30) {
      const year = cur.getFullYear();
      const month = String(cur.getMonth() + 1).padStart(2, '0');
      const day = String(cur.getDate()).padStart(2, '0');
      const curDateStr = `${year}-${month}-${day}`;
      const dateObj = new Date(`${curDateStr}T00:00:00.000Z`);
      const nextDate = new Date(`${curDateStr}T00:00:00.000Z`);
      nextDate.setUTCDate(nextDate.getUTCDate() + 1);

      let existing = await prisma.attendance.findFirst({
        where: {
          studentId: req.user.studentId,
          date: {
            gte: dateObj,
            lt: nextDate,
          },
        },
      });

      if (existing) {
        // Perlindungan ganda: Jangan pernah menimpa HADIR/TERLAMBAT atau kehadiran ber-checkInTime
        if (
          existing.checkInTime ||
          existing.status === AttendanceStatus.HADIR ||
          existing.status === AttendanceStatus.TERLAMBAT
        ) {
          cur.setDate(cur.getDate() + 1);
          count++;
          continue;
        }

        const updated = await prisma.attendance.update({
          where: { id: existing.id },
          data: {
            status: status as AttendanceStatus,
            notes: notes || `Pengajuan ${status}`,
            ...(attachmentPath && { attachment: attachmentPath }),
          },
        });
        records.push(updated);
      } else {
        const created = await prisma.attendance.create({
          data: {
            placementId: placement.id,
            studentId: req.user.studentId,
            date: dateObj,
            status: status as AttendanceStatus,
            notes: notes || `Pengajuan ${status}`,
            attachment: attachmentPath,
          },
        });
        records.push(created);
      }

      cur.setDate(cur.getDate() + 1);
      count++;
    }

    await notifyAttendanceRecipients(
      req.user.id,
      req.user.name || 'Siswa',
      placement,
      `Pengajuan ${status} Berhasil`,
      `Pengajuan ${status} Anda (${startStr}${startStr !== endStr ? ` s.d. ${endStr}` : ''}) berhasil disimpan.`,
      'INFO',
      `Pengajuan ${status} Siswa`,
      `${req.user.name || 'Siswa'} mengajukan ${status} (${startStr}${startStr !== endStr ? ` s.d. ${endStr}` : ''}).`
    );

    res.json({
      success: true,
      message: `Pengajuan ${status} berhasil disimpan${records.length > 1 ? ` (${records.length} hari)` : ''}.`,
      data: records[0] || null,
      records,
    });
  } catch (error: any) {
    console.error('Submit leave error:', error);
    res.status(400).json({ success: false, message: error.message || 'Gagal mengajukan izin/sakit.' });
  }
};

// Get Attendance List with filters
export const getAttendanceList = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { studentId, placementId, startDate, endDate, status } = req.query;

    // Auto-sync ALPA cerdas sebelum menampilkan list presensi
    if (studentId) {
      await syncStudentAlpa(Number(studentId));
    } else if (req.user?.role === 'STUDENT' && req.user.studentId) {
      await syncStudentAlpa(req.user.studentId);
    } else if (req.user?.role === 'SUPER_ADMIN' || req.user?.role === 'ADMIN_PKL') {
      await syncAllActiveStudentsAlpa();
    }

    const where: any = {};

    if (req.user?.role === 'STUDENT' && req.user.studentId) {
      where.studentId = req.user.studentId;
    } else if (req.user?.role === 'COMPANY_SUPERVISOR' && req.user.companySupervisorId) {
      const supervisor = await prisma.companySupervisor.findUnique({
        where: { id: req.user.companySupervisorId },
      });
      if (supervisor?.companyId) {
        where.placement = { companyId: supervisor.companyId };
      } else {
        where.placement = { companySupervisorId: req.user.companySupervisorId };
      }
    } else if (req.user?.role === 'TEACHER' && req.user.teacherId) {
      where.placement = {
        OR: [
          { teacherId: req.user.teacherId },
          { teacherId: null },
        ],
      };
    }

    if (studentId) where.studentId = Number(studentId);
    if (placementId) where.placementId = Number(placementId);
    if (status) where.status = status as AttendanceStatus;

    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(String(startDate));
      if (endDate) where.date.lte = new Date(String(endDate));
    }

    const attendanceList = await prisma.attendance.findMany({
      where,
      include: {
        student: {
          include: {
            user: { select: { name: true, email: true } },
          },
        },
        placement: {
          include: {
            company: { select: { name: true } },
            period: true,
            teacher: { include: { user: { select: { name: true } } } },
            companySupervisor: { include: { user: { select: { name: true } } } },
          },
        },
      },
      orderBy: [
        { date: 'desc' },
        { updatedAt: 'desc' },
        { checkInTime: 'desc' },
        { id: 'desc' },
      ],
    });

    // Summary stats
    const totalHadir = attendanceList.filter((a) => a.status === AttendanceStatus.HADIR).length;
    const totalTerlambat = attendanceList.filter((a) => a.status === AttendanceStatus.TERLAMBAT).length;
    const totalIzin = attendanceList.filter((a) => a.status === AttendanceStatus.IZIN).length;
    const totalSakit = attendanceList.filter((a) => a.status === AttendanceStatus.SAKIT).length;
    const totalAlpa = attendanceList.filter((a) => a.status === AttendanceStatus.ALPA).length;

    res.json({
      success: true,
      data: attendanceList,
      summary: {
        total: attendanceList.length,
        hadir: totalHadir,
        terlambat: totalTerlambat,
        izin: totalIzin,
        sakit: totalSakit,
        alpa: totalAlpa,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Gagal memuat riwayat absensi.', error: error.message });
  }
};
