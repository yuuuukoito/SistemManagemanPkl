import prisma from '../config/prisma.js';
import { PlacementStatus, PeriodStatus, Role } from '@prisma/client';
// Internship Periods
export const getAllPeriods = async (_req, res) => {
    try {
        const periods = await prisma.internshipPeriod.findMany({
            include: {
                _count: { select: { placements: true } },
            },
            orderBy: { startDate: 'desc' },
        });
        res.json({ success: true, data: periods });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal memuat periode PKL.', error: error.message });
    }
};
export const createPeriod = async (req, res) => {
    try {
        const { name, academicYear, startDate, endDate, status } = req.body;
        if (!name || !academicYear || !startDate || !endDate) {
            res.status(400).json({ success: false, message: 'Semua kolom periode PKL wajib diisi.' });
            return;
        }
        const period = await prisma.internshipPeriod.create({
            data: {
                name,
                academicYear,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                status: status || PeriodStatus.PERSIAPAN,
            },
        });
        res.status(201).json({ success: true, message: 'Periode PKL berhasil dibuat.', data: period });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal membuat periode PKL.', error: error.message });
    }
};
export const updatePeriod = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, academicYear, startDate, endDate, status } = req.body;
        const period = await prisma.internshipPeriod.update({
            where: { id: Number(id) },
            data: {
                ...(name && { name }),
                ...(academicYear && { academicYear }),
                ...(startDate && { startDate: new Date(startDate) }),
                ...(endDate && { endDate: new Date(endDate) }),
                ...(status && { status }),
            },
        });
        res.json({ success: true, message: 'Periode PKL berhasil diperbarui.', data: period });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal memperbarui periode PKL.', error: error.message });
    }
};
// Placements
export const getAllPlacements = async (req, res) => {
    try {
        const { periodId, companyId, teacherId, status, search } = req.query;
        const where = {};
        if (periodId)
            where.periodId = Number(periodId);
        if (companyId)
            where.companyId = Number(companyId);
        if (teacherId)
            where.teacherId = Number(teacherId);
        if (status)
            where.status = status;
        if (req.user?.role === Role.COMPANY_SUPERVISOR && req.user.companySupervisorId) {
            const supervisor = await prisma.companySupervisor.findUnique({
                where: { id: req.user.companySupervisorId },
            });
            const supervisorCompanyId = supervisor?.companyId;
            where.OR = [
                { companySupervisorId: req.user.companySupervisorId },
                ...(supervisorCompanyId ? [{ companyId: supervisorCompanyId }] : []),
            ];
        }
        else if (req.user?.role === Role.TEACHER && req.user.teacherId) {
            where.OR = [
                { teacherId: req.user.teacherId },
                { teacherId: null },
            ];
        }
        if (search) {
            const searchCondition = [
                { student: { user: { name: { contains: String(search) } } } },
                { student: { nis: { contains: String(search) } } },
                { company: { name: { contains: String(search) } } },
            ];
            if (where.OR) {
                where.AND = [
                    { OR: where.OR },
                    { OR: searchCondition },
                ];
                delete where.OR;
            }
            else {
                where.OR = searchCondition;
            }
        }
        const placements = await prisma.placement.findMany({
            where,
            include: {
                student: { include: { user: true } },
                company: true,
                period: true,
                teacher: { include: { user: true } },
                companySupervisor: { include: { user: true } },
                _count: {
                    select: {
                        attendance: true,
                        journals: true,
                        assessments: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        res.json({ success: true, data: placements });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal memuat data penempatan.', error: error.message });
    }
};
export const createPlacement = async (req, res) => {
    try {
        const { studentId, studentIds, companyId, periodId, teacherId, companySupervisorId, division, startDate, endDate, notes } = req.body;
        const rawIds = Array.isArray(studentIds) && studentIds.length > 0
            ? studentIds.map(Number)
            : studentId ? [Number(studentId)] : [];
        if (rawIds.length === 0 || !companyId || !periodId) {
            res.status(400).json({ success: false, message: 'Pilih minimal 1 Siswa, Perusahaan, dan Periode wajib dipilih.' });
            return;
        }
        let createdPlacementsCount = 0;
        let skippedCount = 0;
        // Check if teacher exists if none specified
        let targetTeacherId = teacherId ? Number(teacherId) : null;
        if (!targetTeacherId) {
            const defaultTeacher = await prisma.teacher.findFirst({ orderBy: { id: 'asc' } });
            if (defaultTeacher) {
                targetTeacherId = defaultTeacher.id;
            }
        }
        // Check if company has an existing supervisor if none specified
        let targetSupervisorId = companySupervisorId ? Number(companySupervisorId) : null;
        if (!targetSupervisorId && companyId) {
            const existingSupervisor = await prisma.companySupervisor.findFirst({
                where: { companyId: Number(companyId) },
                orderBy: { id: 'asc' },
            });
            if (existingSupervisor) {
                targetSupervisorId = existingSupervisor.id;
            }
        }
        for (const sid of rawIds) {
            const existing = await prisma.placement.findFirst({
                where: {
                    studentId: sid,
                    status: { in: [PlacementStatus.PENGAJUAN, PlacementStatus.DISETUJUI, PlacementStatus.BERJALAN] },
                },
            });
            if (existing) {
                skippedCount++;
                continue;
            }
            await prisma.placement.create({
                data: {
                    studentId: sid,
                    companyId: Number(companyId),
                    periodId: Number(periodId),
                    teacherId: targetTeacherId,
                    companySupervisorId: targetSupervisorId,
                    division: division || 'Umum',
                    startDate: startDate ? new Date(startDate) : null,
                    endDate: endDate ? new Date(endDate) : null,
                    notes,
                    status: PlacementStatus.BERJALAN,
                },
            });
            await prisma.student.update({
                where: { id: sid },
                data: { status: 'PKL' },
            });
            createdPlacementsCount++;
        }
        res.status(201).json({
            success: true,
            message: `Penempatan berhasil dibuat untuk ${createdPlacementsCount} siswa${skippedCount > 0 ? ` (${skippedCount} siswa sudah memiliki penempatan aktif)` : ''}.`,
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal membuat penempatan.', error: error.message });
    }
};
export const updatePlacement = async (req, res) => {
    try {
        const { id } = req.params;
        const { companyId, periodId, teacherId, companySupervisorId, division, status, startDate, endDate, notes } = req.body;
        const placement = await prisma.placement.update({
            where: { id: Number(id) },
            data: {
                ...(companyId && { companyId: Number(companyId) }),
                ...(periodId && { periodId: Number(periodId) }),
                ...(teacherId !== undefined && { teacherId: teacherId ? Number(teacherId) : null }),
                ...(companySupervisorId !== undefined && { companySupervisorId: companySupervisorId ? Number(companySupervisorId) : null }),
                ...(division && { division }),
                ...(status && { status }),
                ...(startDate && { startDate: new Date(startDate) }),
                ...(endDate && { endDate: new Date(endDate) }),
                ...(notes !== undefined && { notes }),
            },
            include: {
                student: { include: { user: true } },
                company: true,
                teacher: { include: { user: true } },
                companySupervisor: { include: { user: true } },
            },
        });
        res.json({ success: true, message: 'Data penempatan berhasil diperbarui.', data: placement });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal memperbarui penempatan.', error: error.message });
    }
};
export const deletePlacement = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.placement.delete({ where: { id: Number(id) } });
        res.json({ success: true, message: 'Penempatan berhasil dihapus.' });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal menghapus penempatan.', error: error.message });
    }
};
export const bulkDeletePlacements = async (req, res) => {
    try {
        const { ids } = req.body;
        if (!Array.isArray(ids) || ids.length === 0) {
            res.status(400).json({ success: false, message: 'Daftar ID penempatan wajib diisi.' });
            return;
        }
        const placementIds = ids.map(Number);
        await prisma.placement.deleteMany({
            where: { id: { in: placementIds } },
        });
        res.json({
            success: true,
            message: `Berhasil menghapus ${placementIds.length} penempatan PKL.`,
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal menghapus penempatan massal.', error: error.message });
    }
};
