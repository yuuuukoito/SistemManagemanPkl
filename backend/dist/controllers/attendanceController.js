import prisma from '../config/prisma.js';
import { AttendanceStatus } from '@prisma/client';
// Get today's attendance status for student
export const getTodayAttendance = async (req, res) => {
    try {
        if (!req.user || !req.user.studentId) {
            res.status(400).json({ success: false, message: 'Hanya siswa yang dapat mengakses kehadiran pribadi.' });
            return;
        }
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const attendance = await prisma.attendance.findFirst({
            where: {
                studentId: req.user.studentId,
                date: {
                    gte: today,
                    lt: tomorrow,
                },
            },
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
        const placement = await prisma.placement.findFirst({
            where: {
                studentId: req.user.studentId,
                status: 'BERJALAN',
            },
        });
        if (!placement) {
            res.status(400).json({ success: false, message: 'Anda belum memiliki penempatan PKL yang aktif.' });
            return;
        }
        const today = new Date();
        const dateOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const existing = await prisma.attendance.findFirst({
            where: {
                studentId: req.user.studentId,
                date: dateOnly,
            },
        });
        if (existing && existing.checkInTime) {
            res.status(400).json({ success: false, message: 'Anda sudah melakukan absen masuk hari ini.' });
            return;
        }
        // Determine if late (e.g. after 08:00 AM)
        const currentHour = today.getHours();
        const currentMinute = today.getMinutes();
        let status = AttendanceStatus.HADIR;
        if (currentHour > 8 || (currentHour === 8 && currentMinute > 15)) {
            status = AttendanceStatus.TERLAMBAT;
        }
        let record;
        if (existing) {
            record = await prisma.attendance.update({
                where: { id: existing.id },
                data: {
                    checkInTime: today,
                    status,
                    notes: notes || existing.notes,
                    latitude: latitude ? parseFloat(latitude) : null,
                    longitude: longitude ? parseFloat(longitude) : null,
                },
            });
        }
        else {
            record = await prisma.attendance.create({
                data: {
                    placementId: placement.id,
                    studentId: req.user.studentId,
                    date: dateOnly,
                    checkInTime: today,
                    status,
                    notes: notes || 'Absen Masuk Web PKL',
                    latitude: latitude ? parseFloat(latitude) : null,
                    longitude: longitude ? parseFloat(longitude) : null,
                },
            });
        }
        res.json({
            success: true,
            message: `Absen masuk berhasil (${status === AttendanceStatus.TERLAMBAT ? 'Terlambat' : 'Tepat Waktu'}).`,
            data: record,
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal melakukan absen masuk.', error: error.message });
    }
};
// Check-out
export const checkOut = async (req, res) => {
    try {
        if (!req.user || !req.user.studentId) {
            res.status(400).json({ success: false, message: 'Hanya akun siswa yang dapat melakukan absensi.' });
            return;
        }
        const today = new Date();
        const dateOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const attendance = await prisma.attendance.findFirst({
            where: {
                studentId: req.user.studentId,
                date: dateOnly,
            },
        });
        if (!attendance) {
            res.status(400).json({ success: false, message: 'Anda belum melakukan absen masuk hari ini.' });
            return;
        }
        if (attendance.checkOutTime) {
            res.status(400).json({ success: false, message: 'Anda sudah melakukan absen pulang hari ini.' });
            return;
        }
        const updated = await prisma.attendance.update({
            where: { id: attendance.id },
            data: {
                checkOutTime: today,
            },
        });
        res.json({
            success: true,
            message: 'Absen pulang berhasil dicatat.',
            data: updated,
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal melakukan absen pulang.', error: error.message });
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
        if (!date || !status || !['IZIN', 'SAKIT'].includes(status)) {
            res.status(400).json({ success: false, message: 'Tanggal dan status izin (IZIN/SAKIT) wajib diisi.' });
            return;
        }
        const placement = await prisma.placement.findFirst({
            where: {
                studentId: req.user.studentId,
                status: 'BERJALAN',
            },
        });
        if (!placement) {
            res.status(400).json({ success: false, message: 'Anda belum memiliki penempatan PKL aktif.' });
            return;
        }
        const targetDate = new Date(date);
        const dateOnly = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
        const attachmentPath = file ? `/uploads/${file.filename}` : null;
        const record = await prisma.attendance.upsert({
            where: {
                studentId_date: {
                    studentId: req.user.studentId,
                    date: dateOnly,
                },
            },
            update: {
                status: status,
                notes: notes || `Pengajuan ${status}`,
                attachment: attachmentPath,
            },
            create: {
                placementId: placement.id,
                studentId: req.user.studentId,
                date: dateOnly,
                status: status,
                notes: notes || `Pengajuan ${status}`,
                attachment: attachmentPath,
            },
        });
        res.json({
            success: true,
            message: `Pengajuan ${status} berhasil disimpan.`,
            data: record,
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal mengajukan izin/sakit.', error: error.message });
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
