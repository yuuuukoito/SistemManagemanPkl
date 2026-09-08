import prisma from '../config/prisma.js';
import { AttendanceStatus } from '@prisma/client';
const getTodayDateObj = (inputDate) => {
    const d = inputDate ? new Date(inputDate) : new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;
    const dateObj = new Date(`${dateStr}T12:00:00.000Z`);
    return { dateStr, dateObj, now: d };
};
const getStudentPlacement = async (studentId) => {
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
// Get today's attendance status for student
export const getTodayAttendance = async (req, res) => {
    try {
        if (!req.user || !req.user.studentId) {
            res.status(400).json({ success: false, message: 'Hanya siswa yang dapat mengakses kehadiran pribadi.' });
            return;
        }
        const { dateObj } = getTodayDateObj();
        const attendance = await prisma.attendance.findFirst({
            where: {
                studentId: req.user.studentId,
                date: dateObj,
            },
            orderBy: { id: 'desc' },
        });
        res.json({ success: true, data: attendance });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal mengambil status kehadiran hari ini.', error: error.message });
    }
};
// Check-in or mark presence
export const checkIn = async (req, res) => {
    try {
        if (!req.user || !req.user.studentId) {
            res.status(400).json({ success: false, message: 'Hanya akun siswa yang dapat melakukan absensi.' });
            return;
        }
        const { latitude, longitude, notes } = req.body;
        const placement = await getStudentPlacement(req.user.studentId);
        if (!placement) {
            res.status(400).json({ success: false, message: 'Anda belum memiliki penempatan PKL aktif.' });
            return;
        }
        const { dateObj, now } = getTodayDateObj();
        let existing = await prisma.attendance.findFirst({
            where: {
                studentId: req.user.studentId,
                date: dateObj,
            },
        });
        if (existing && existing.checkInTime) {
            res.status(400).json({ success: false, message: 'Anda sudah melakukan absen masuk hari ini.' });
            return;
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
        let status = AttendanceStatus.HADIR;
        if (currentHour > targetH || (currentHour === targetH && currentMinute > targetM)) {
            status = AttendanceStatus.TERLAMBAT;
        }
        let record;
        if (existing) {
            record = await prisma.attendance.update({
                where: { id: existing.id },
                data: {
                    checkInTime: now,
                    status: existing.status === 'HADIR' ? status : existing.status,
                    notes: notes || existing.notes,
                    latitude: latitude ? parseFloat(latitude) : existing.latitude,
                    longitude: longitude ? parseFloat(longitude) : existing.longitude,
                },
            });
        }
        else {
            try {
                record = await prisma.attendance.create({
                    data: {
                        placementId: placement.id,
                        studentId: req.user.studentId,
                        date: dateObj,
                        checkInTime: now,
                        status,
                        notes: notes || 'Absen Masuk Web PKL',
                        latitude: latitude ? parseFloat(latitude) : null,
                        longitude: longitude ? parseFloat(longitude) : null,
                    },
                });
            }
            catch (createErr) {
                const latestRow = await prisma.attendance.findFirst({
                    where: { studentId: req.user.studentId },
                    orderBy: { id: 'desc' },
                });
                if (latestRow) {
                    record = await prisma.attendance.update({
                        where: { id: latestRow.id },
                        data: {
                            checkInTime: now,
                            status,
                            notes: notes || latestRow.notes,
                        },
                    });
                }
                else {
                    throw createErr;
                }
            }
        }
        res.json({
            success: true,
            message: `Absen masuk berhasil (${status === AttendanceStatus.TERLAMBAT ? 'Terlambat' : 'Tepat Waktu'}).`,
            data: record,
        });
    }
    catch (error) {
        console.error('Check-in error:', error);
        res.status(400).json({ success: false, message: error.message || 'Gagal melakukan absen masuk.' });
    }
};
// Check-out
export const checkOut = async (req, res) => {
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
        const { dateObj, now } = getTodayDateObj();
        let attendance = await prisma.attendance.findFirst({
            where: {
                studentId: req.user.studentId,
                date: dateObj,
            },
        });
        if (!attendance) {
            const latest = await prisma.attendance.findFirst({
                where: { studentId: req.user.studentId },
                orderBy: { id: 'desc' },
            });
            if (latest) {
                const todayYMD = now.toISOString().split('T')[0];
                const rowYMD = new Date(latest.date).toISOString().split('T')[0];
                const createdYMD = new Date(latest.createdAt).toISOString().split('T')[0];
                if (todayYMD === rowYMD || createdYMD === todayYMD) {
                    attendance = latest;
                }
            }
        }
        if (attendance && attendance.checkOutTime) {
            res.status(400).json({ success: false, message: 'Anda sudah melakukan absen pulang hari ini.' });
            return;
        }
        let updated;
        if (attendance) {
            updated = await prisma.attendance.update({
                where: { id: attendance.id },
                data: {
                    checkOutTime: now,
                },
            });
        }
        else {
            try {
                updated = await prisma.attendance.create({
                    data: {
                        placementId: placement.id,
                        studentId: req.user.studentId,
                        date: dateObj,
                        checkOutTime: now,
                        status: AttendanceStatus.HADIR,
                        notes: 'Absen Pulang Web PKL',
                    },
                });
            }
            catch (createErr) {
                const latestRow = await prisma.attendance.findFirst({
                    where: { studentId: req.user.studentId },
                    orderBy: { id: 'desc' },
                });
                if (latestRow) {
                    updated = await prisma.attendance.update({
                        where: { id: latestRow.id },
                        data: { checkOutTime: now },
                    });
                }
                else {
                    throw createErr;
                }
            }
        }
        res.json({
            success: true,
            message: 'Absen pulang berhasil dicatat.',
            data: updated,
        });
    }
    catch (error) {
        console.error('Check-out error:', error);
        res.status(400).json({ success: false, message: error.message || 'Gagal melakukan absen pulang.' });
    }
};
// Request Permission / Sick Leave
export const submitLeave = async (req, res) => {
    try {
        if (!req.user || !req.user.studentId) {
            res.status(400).json({ success: false, message: 'Hanya akun siswa yang dapat mengajukan izin/sakit.' });
            return;
        }
        const { date, status, notes } = req.body;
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
        const { dateObj } = getTodayDateObj(date);
        const attachmentPath = file ? `/uploads/${file.filename}` : null;
        let existing = await prisma.attendance.findFirst({
            where: {
                studentId: req.user.studentId,
                date: dateObj,
            },
        });
        let record;
        if (existing) {
            record = await prisma.attendance.update({
                where: { id: existing.id },
                data: {
                    status: status,
                    notes: notes || `Pengajuan ${status}`,
                    ...(attachmentPath && { attachment: attachmentPath }),
                },
            });
        }
        else {
            try {
                record = await prisma.attendance.create({
                    data: {
                        placementId: placement.id,
                        studentId: req.user.studentId,
                        date: dateObj,
                        status: status,
                        notes: notes || `Pengajuan ${status}`,
                        attachment: attachmentPath,
                    },
                });
            }
            catch (createErr) {
                const latestRow = await prisma.attendance.findFirst({
                    where: { studentId: req.user.studentId },
                    orderBy: { id: 'desc' },
                });
                if (latestRow) {
                    record = await prisma.attendance.update({
                        where: { id: latestRow.id },
                        data: {
                            status: status,
                            notes: notes || `Pengajuan ${status}`,
                            ...(attachmentPath && { attachment: attachmentPath }),
                        },
                    });
                }
                else {
                    throw createErr;
                }
            }
        }
        res.json({
            success: true,
            message: `Pengajuan ${status} berhasil disimpan.`,
            data: record,
        });
    }
    catch (error) {
        console.error('Submit leave error:', error);
        res.status(400).json({ success: false, message: error.message || 'Gagal mengajukan izin/sakit.' });
    }
};
// Get Attendance List with filters
export const getAttendanceList = async (req, res) => {
    try {
        const { studentId, placementId, startDate, endDate, status } = req.query;
        const where = {};
        if (req.user?.role === 'STUDENT' && req.user.studentId) {
            where.studentId = req.user.studentId;
        }
        else if (req.user?.role === 'COMPANY_SUPERVISOR' && req.user.companySupervisorId) {
            const supervisor = await prisma.companySupervisor.findUnique({
                where: { id: req.user.companySupervisorId },
            });
            const supervisorCompanyId = supervisor?.companyId;
            where.placement = {
                OR: [
                    { companySupervisorId: req.user.companySupervisorId },
                    ...(supervisorCompanyId ? [{ companyId: supervisorCompanyId }] : []),
                ],
            };
        }
        else if (req.user?.role === 'TEACHER' && req.user.teacherId) {
            where.placement = {
                OR: [
                    { teacherId: req.user.teacherId },
                    { teacherId: null },
                ],
            };
        }
        else if (studentId) {
            where.studentId = Number(studentId);
        }
        if (placementId)
            where.placementId = Number(placementId);
        if (status)
            where.status = status;
        if (startDate || endDate) {
            where.date = {};
            if (startDate)
                where.date.gte = new Date(String(startDate));
            if (endDate)
                where.date.lte = new Date(String(endDate));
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
                    },
                },
            },
            orderBy: { date: 'desc' },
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
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal memuat riwayat absensi.', error: error.message });
    }
};
