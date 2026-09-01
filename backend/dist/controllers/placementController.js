import prisma from '../config/prisma.js';
import { PlacementStatus, PeriodStatus } from '@prisma/client';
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
        if (search) {
            where.OR = [
                { student: { user: { name: { contains: String(search) } } } },
                { student: { nis: { contains: String(search) } } },
                { company: { name: { contains: String(search) } } },
            ];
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
        const { studentId, companyId, periodId, teacherId, companySupervisorId, division, startDate, endDate, notes } = req.body;
        if (!studentId || !companyId || !periodId) {
            res.status(400).json({ success: false, message: 'Siswa, Perusahaan, dan Periode wajib dipilih.' });
            return;
        }
        // Check if student already has active placement
        const existing = await prisma.placement.findFirst({
            where: {
                studentId: Number(studentId),
                status: { in: [PlacementStatus.PENGAJUAN, PlacementStatus.DISETUJUI, PlacementStatus.BERJALAN] },
            },
        });
        if (existing) {
            res.status(400).json({ success: false, message: 'Siswa ini sudah memiliki penempatan PKL yang aktif.' });
            return;
        }
        const placement = await prisma.placement.create({
            data: {
                studentId: Number(studentId),
                companyId: Number(companyId),
                periodId: Number(periodId),
                teacherId: teacherId ? Number(teacherId) : null,
                companySupervisorId: companySupervisorId ? Number(companySupervisorId) : null,
                division: division || 'Umum',
                startDate: startDate ? new Date(startDate) : null,
                endDate: endDate ? new Date(endDate) : null,
                notes,
                status: PlacementStatus.BERJALAN,
            },
            include: {
                student: { include: { user: true } },
                company: true,
                period: true,
                teacher: { include: { user: true } },
                companySupervisor: { include: { user: true } },
            },
        });
        // Update student status to PKL
        await prisma.student.update({
            where: { id: Number(studentId) },
            data: { status: 'PKL' },
        });
        res.status(201).json({ success: true, message: 'Penempatan siswa berhasil dibuat.', data: placement });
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
