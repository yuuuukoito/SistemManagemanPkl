import prisma from '../config/prisma.js';
import { JournalStatus, Role } from '@prisma/client';
const getTodayDateRange = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;
    const start = new Date(`${dateStr}T00:00:00.000Z`);
    const end = new Date(`${dateStr}T00:00:00.000Z`);
    end.setUTCDate(end.getUTCDate() + 1);
    return { start, end, dateStr };
};
export const getDashboardStats = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Tidak terautentikasi.' });
            return;
        }
        const { role, studentId, teacherId, companySupervisorId } = req.user;
        // 1. Admin Dashboard Stats
        if (role === Role.SUPER_ADMIN || role === Role.ADMIN_PKL) {
            const totalStudents = await prisma.student.count();
            const totalTeachers = await prisma.teacher.count();
            const totalCompanies = await prisma.company.count();
            const activePlacements = await prisma.placement.count({ where: { status: 'BERJALAN' } });
            const pendingJournals = await prisma.dailyJournal.count({ where: { status: JournalStatus.MENUNGGU_REVIEW } });
            const { start: todayStart, end: todayEnd } = getTodayDateRange();
            const totalAttendancesToday = await prisma.attendance.count({
                where: {
                    date: {
                        gte: todayStart,
                        lt: todayEnd,
                    },
                },
            });
            const recentJournals = await prisma.dailyJournal.findMany({
                take: 5,
                orderBy: [
                    { date: 'desc' },
                    { createdAt: 'desc' },
                    { id: 'desc' },
                ],
                include: {
                    student: { include: { user: { select: { name: true } } } },
                    placement: { include: { company: { select: { name: true } } } },
                },
            });
            const recentPlacements = await prisma.placement.findMany({
                take: 5,
                orderBy: { createdAt: 'desc' },
                include: {
                    student: { include: { user: true } },
                    company: true,
                    period: true,
                    teacher: { include: { user: true } },
                },
            });
            res.json({
                success: true,
                data: {
                    role,
                    overview: {
                        totalStudents,
                        totalTeachers,
                        totalCompanies,
                        activePlacements,
                        pendingJournals,
                        totalAttendancesToday,
                    },
                    recentJournals,
                    recentPlacements,
                },
            });
            return;
        }
        // 2. Student Dashboard Stats
        if (role === Role.STUDENT && studentId) {
            let placement = await prisma.placement.findFirst({
                where: { studentId, status: { in: ['BERJALAN', 'DISETUJUI', 'PENGAJUAN'] } },
                include: {
                    student: { include: { user: true } },
                    company: {
                        include: {
                            supervisors: { include: { user: true } },
                        },
                    },
                    period: true,
                    teacher: { include: { user: true } },
                    companySupervisor: { include: { user: true } },
                },
                orderBy: { createdAt: 'desc' },
            });
            if (!placement) {
                placement = await prisma.placement.findFirst({
                    where: { studentId },
                    include: {
                        student: { include: { user: true } },
                        company: {
                            include: {
                                supervisors: { include: { user: true } },
                            },
                        },
                        period: true,
                        teacher: { include: { user: true } },
                        companySupervisor: { include: { user: true } },
                    },
                    orderBy: { createdAt: 'desc' },
                });
            }
            // Do not auto-mutate placements in background. Placements are managed exclusively by admin.
            const { start: todayStart, end: todayEnd } = getTodayDateRange();
            const todayAttendance = await prisma.attendance.findFirst({
                where: {
                    studentId,
                    date: { gte: todayStart, lt: todayEnd },
                },
            });
            const allAttendances = await prisma.attendance.findMany({ where: { studentId } });
            const totalHadir = allAttendances.filter((a) => a.status === 'HADIR' || a.status === 'TERLAMBAT').length;
            const totalIzinSakit = allAttendances.filter((a) => a.status === 'IZIN' || a.status === 'SAKIT').length;
            const totalTerlambat = allAttendances.filter((a) => a.status === 'TERLAMBAT').length;
            const journals = await prisma.dailyJournal.findMany({
                where: { studentId },
                take: 5,
                orderBy: [
                    { date: 'desc' },
                    { createdAt: 'desc' },
                    { id: 'desc' },
                ],
                include: { comments: { include: { user: true } } },
            });
            const assessments = placement
                ? await prisma.assessment.findMany({
                    where: { placementId: placement.id },
                    include: { details: true },
                })
                : [];
            const studentProfile = placement?.student || await prisma.student.findUnique({
                where: { id: studentId },
                include: { user: true },
            });
            const totalJournalsCount = await prisma.dailyJournal.count({ where: { studentId } });
            res.json({
                success: true,
                data: {
                    role,
                    student: studentProfile,
                    placement,
                    todayAttendance,
                    lastJournal: journals[0] || null,
                    attendanceStats: {
                        totalDays: allAttendances.length,
                        hadir: totalHadir,
                        terlambat: totalTerlambat,
                        izinSakit: totalIzinSakit,
                    },
                    totalJournalsCount,
                    recentJournals: journals,
                    assessments,
                },
            });
            return;
        }
        // 3. Teacher Dashboard Stats
        if (role === Role.TEACHER && teacherId) {
            const placementWhere = {
                teacherId,
                status: { in: ['BERJALAN', 'DISETUJUI'] },
            };
            const myStudents = await prisma.placement.findMany({
                where: placementWhere,
                include: {
                    student: { include: { user: true } },
                    company: true,
                    period: true,
                    _count: {
                        select: {
                            journals: true,
                            attendance: true,
                        },
                    },
                },
                orderBy: {
                    student: { user: { name: 'asc' } },
                },
            });
            // Today's date range (midnight UTC to midnight UTC)
            const { start: todayStart, end: todayEnd } = getTodayDateRange();
            const studentIds = myStudents.map((p) => p.studentId);
            const todayAttendances = studentIds.length > 0 ? await prisma.attendance.findMany({
                where: {
                    studentId: { in: studentIds },
                    date: { gte: todayStart, lt: todayEnd },
                },
            }) : [];
            const attendanceMap = new Map();
            for (const att of todayAttendances) {
                attendanceMap.set(att.studentId, att);
            }
            let hadirCount = 0;
            let terlambatCount = 0;
            let izinCount = 0;
            let sakitCount = 0;
            for (const att of todayAttendances) {
                if (att.status === 'HADIR')
                    hadirCount++;
                else if (att.status === 'TERLAMBAT')
                    terlambatCount++;
                else if (att.status === 'IZIN')
                    izinCount++;
                else if (att.status === 'SAKIT')
                    sakitCount++;
            }
            const totalHadirDanTerlambat = hadirCount + terlambatCount;
            const totalIzinSakit = izinCount + sakitCount;
            const belumHadirCount = Math.max(0, myStudents.length - (totalHadirDanTerlambat + totalIzinSakit));
            const studentsWithAttendance = myStudents.map((p) => ({
                ...p,
                todayAttendance: attendanceMap.get(p.studentId) || null,
            }));
            // Fetch journals requiring teacher review (only MENUNGGU_REVIEW status for teacher)
            const pendingJournals = await prisma.dailyJournal.findMany({
                where: {
                    placement: placementWhere,
                    teacherStatus: JournalStatus.MENUNGGU_REVIEW,
                },
                include: {
                    student: { include: { user: true } },
                    placement: { include: { company: true } },
                    comments: { include: { user: true } },
                },
                orderBy: [
                    { date: 'desc' },
                    { createdAt: 'desc' },
                    { id: 'desc' },
                ],
                take: 10,
            });
            const recentMonitorings = await prisma.monitoring.findMany({
                where: { teacherId },
                include: {
                    placement: { include: { student: { include: { user: true } }, company: true } },
                },
                orderBy: { date: 'desc' },
                take: 5,
            });
            res.json({
                success: true,
                data: {
                    role,
                    totalMentored: myStudents.length,
                    pendingReviewCount: pendingJournals.length,
                    todayStats: {
                        hadir: hadirCount,
                        terlambat: terlambatCount,
                        totalHadir: totalHadirDanTerlambat,
                        izin: izinCount,
                        sakit: sakitCount,
                        totalIzinSakit,
                        belumHadir: belumHadirCount,
                    },
                    students: studentsWithAttendance,
                    pendingJournals,
                    recentMonitorings,
                },
            });
            return;
        }
        // 4. Company Supervisor Dashboard Stats
        if (role === Role.COMPANY_SUPERVISOR && companySupervisorId) {
            const supervisor = await prisma.companySupervisor.findUnique({
                where: { id: companySupervisorId },
                include: {
                    company: true,
                    user: { select: { id: true, name: true, email: true, phone: true } },
                },
            });
            const supervisorCompanyId = supervisor?.companyId;
            if (!supervisorCompanyId) {
                res.json({
                    success: true,
                    data: {
                        role,
                        supervisor,
                        company: null,
                        totalInterns: 0,
                        pendingReviewCount: 0,
                        todayStats: { hadir: 0, terlambat: 0, totalHadir: 0, izin: 0, sakit: 0, totalIzinSakit: 0, belumHadir: 0 },
                        interns: [],
                        pendingJournals: [],
                    },
                });
                return;
            }
            // Strictly only students placed at this supervisor's company
            const placementCondition = {
                companyId: supervisorCompanyId,
                status: { in: ['BERJALAN', 'DISETUJUI'] },
            };
            const myInterns = await prisma.placement.findMany({
                where: placementCondition,
                include: {
                    student: { include: { user: true } },
                    company: true,
                    period: true,
                    teacher: { include: { user: true } },
                    _count: {
                        select: {
                            journals: true,
                            attendance: true,
                        },
                    },
                },
                orderBy: {
                    student: { user: { name: 'asc' } },
                },
            });
            // Today's date range (midnight UTC to midnight UTC)
            const { start: todayStart, end: todayEnd } = getTodayDateRange();
            const studentIds = myInterns.map((p) => p.studentId);
            const todayAttendances = await prisma.attendance.findMany({
                where: {
                    studentId: { in: studentIds },
                    date: { gte: todayStart, lt: todayEnd },
                },
            });
            const attendanceMap = new Map();
            for (const att of todayAttendances) {
                attendanceMap.set(att.studentId, att);
            }
            let hadirCount = 0;
            let terlambatCount = 0;
            let izinCount = 0;
            let sakitCount = 0;
            for (const att of todayAttendances) {
                if (att.status === 'HADIR')
                    hadirCount++;
                else if (att.status === 'TERLAMBAT')
                    terlambatCount++;
                else if (att.status === 'IZIN')
                    izinCount++;
                else if (att.status === 'SAKIT')
                    sakitCount++;
            }
            const totalHadirDanTerlambat = hadirCount + terlambatCount;
            const totalIzinSakit = izinCount + sakitCount;
            const belumHadirCount = Math.max(0, myInterns.length - (totalHadirDanTerlambat + totalIzinSakit));
            // Attach real today attendance to each intern
            const internsWithAttendance = myInterns.map((p) => ({
                ...p,
                todayAttendance: attendanceMap.get(p.studentId) || null,
            }));
            // Only pending journals from interns in this company
            const pendingJournals = await prisma.dailyJournal.findMany({
                where: {
                    placement: placementCondition,
                    mentorStatus: JournalStatus.MENUNGGU_REVIEW,
                },
                include: {
                    student: { include: { user: true } },
                    placement: { include: { company: true } },
                },
                orderBy: [
                    { date: 'desc' },
                    { createdAt: 'desc' },
                    { id: 'desc' },
                ],
                take: 10,
            });
            res.json({
                success: true,
                data: {
                    role,
                    supervisor,
                    company: supervisor.company,
                    totalInterns: myInterns.length,
                    pendingReviewCount: pendingJournals.length,
                    todayStats: {
                        hadir: hadirCount,
                        terlambat: terlambatCount,
                        totalHadir: totalHadirDanTerlambat,
                        izin: izinCount,
                        sakit: sakitCount,
                        totalIzinSakit,
                        belumHadir: belumHadirCount,
                    },
                    interns: internsWithAttendance,
                    pendingJournals,
                },
            });
            return;
        }
        res.json({ success: true, data: { role, message: 'Data siap.' } });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal memuat statistik dashboard.', error: error.message });
    }
};
