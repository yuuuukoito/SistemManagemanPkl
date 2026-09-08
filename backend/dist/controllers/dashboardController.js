import prisma from '../config/prisma.js';
import { JournalStatus, Role } from '@prisma/client';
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
            const totalAttendancesToday = await prisma.attendance.count({
                where: {
                    date: {
                        gte: new Date(new Date().setHours(0, 0, 0, 0)),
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
            if (placement) {
                // Dynamic fallback & auto-linking if teacher is null on placement
                if (!placement.teacher) {
                    const defaultTeacher = await prisma.teacher.findFirst({
                        include: { user: true },
                        orderBy: { id: 'asc' },
                    });
                    if (defaultTeacher) {
                        placement.teacher = defaultTeacher;
                        await prisma.placement.update({
                            where: { id: placement.id },
                            data: { teacherId: defaultTeacher.id },
                        }).catch(() => { });
                    }
                }
                // Dynamic fallback & auto-linking if companySupervisor is null on placement
                if (!placement.companySupervisor) {
                    const supervisor = await prisma.companySupervisor.findFirst({
                        where: { companyId: placement.companyId },
                        include: { user: true },
                        orderBy: { id: 'asc' },
                    });
                    if (supervisor) {
                        placement.companySupervisor = supervisor;
                        await prisma.placement.update({
                            where: { id: placement.id },
                            data: { companySupervisorId: supervisor.id },
                        }).catch(() => { });
                    }
                }
            }
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);
            const todayAttendance = await prisma.attendance.findFirst({
                where: {
                    studentId,
                    date: { gte: today, lt: tomorrow },
                },
            });
            const allAttendances = await prisma.attendance.findMany({ where: { studentId } });
            const totalHadir = allAttendances.filter((a) => a.status === 'HADIR' || a.status === 'TERLAMBAT').length;
            const totalIzinSakit = allAttendances.filter((a) => a.status === 'IZIN' || a.status === 'SAKIT').length;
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
            res.json({
                success: true,
                data: {
                    role,
                    placement,
                    todayAttendance,
                    attendanceStats: {
                        totalDays: allAttendances.length,
                        hadir: totalHadir,
                        izinSakit: totalIzinSakit,
                    },
                    recentJournals: journals,
                    assessments,
                },
            });
            return;
        }
        // 3. Teacher Dashboard Stats
        if (role === Role.TEACHER && teacherId) {
            const placementWhere = {
                OR: [
                    { teacherId },
                    { teacherId: null },
                ],
                status: { in: ['BERJALAN', 'DISETUJUI', 'PENGAJUAN'] },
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
            });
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
                    students: myStudents,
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
            });
            const supervisorCompanyId = supervisor?.companyId;
            const placementCondition = {
                OR: [
                    { companySupervisorId },
                    ...(supervisorCompanyId ? [{ companyId: supervisorCompanyId }] : []),
                ],
                status: 'BERJALAN',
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
            });
            const pendingJournals = await prisma.dailyJournal.findMany({
                where: {
                    placement: placementCondition,
                    mentorStatus: JournalStatus.MENUNGGU_REVIEW,
                },
                include: {
                    student: { include: { user: true } },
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
                    totalInterns: myInterns.length,
                    pendingReviewCount: pendingJournals.length,
                    interns: myInterns,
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
