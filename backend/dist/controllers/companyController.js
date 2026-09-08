import bcrypt from 'bcryptjs';
import prisma from '../config/prisma.js';
import { Role } from '@prisma/client';
export const getAllCompanies = async (req, res) => {
    try {
        const { search, statusCooperation } = req.query;
        const where = {};
        if (statusCooperation)
            where.statusCooperation = String(statusCooperation);
        if (search) {
            where.OR = [
                { name: { contains: String(search) } },
                { sector: { contains: String(search) } },
                { picName: { contains: String(search) } },
                { email: { contains: String(search) } },
            ];
        }
        const companies = await prisma.company.findMany({
            where,
            include: {
                supervisors: {
                    include: {
                        user: { select: { id: true, name: true, email: true, phone: true } },
                    },
                },
                placements: {
                    include: {
                        student: { include: { user: { select: { name: true } } } },
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        res.json({ success: true, data: companies });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal mengambil data perusahaan.', error: error.message });
    }
};
export const getCompanyById = async (req, res) => {
    try {
        const { id } = req.params;
        const company = await prisma.company.findUnique({
            where: { id: Number(id) },
            include: {
                supervisors: {
                    include: { user: true },
                },
                placements: {
                    include: {
                        student: { include: { user: true } },
                        period: true,
                        teacher: { include: { user: true } },
                    },
                },
            },
        });
        if (!company) {
            res.status(404).json({ success: false, message: 'Perusahaan tidak ditemukan.' });
            return;
        }
        res.json({ success: true, data: company });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal mengambil detail perusahaan.', error: error.message });
    }
};
export const createCompany = async (req, res) => {
    try {
        const { name, address, sector, picName, contact, email, quota, statusCooperation, checkInTime, lateTolerance, checkOutTime } = req.body;
        if (!name || !address || !sector || !picName || !contact || !email) {
            res.status(400).json({ success: false, message: 'Semua field wajib diisi.' });
            return;
        }
        const company = await prisma.company.create({
            data: {
                name,
                address,
                sector,
                picName,
                contact,
                email,
                quota: Number(quota) || 5,
                statusCooperation: statusCooperation || 'AKTIF',
                checkInTime: checkInTime || '08:00',
                lateTolerance: lateTolerance || '08:15',
                checkOutTime: checkOutTime || '16:00',
            },
        });
        res.status(201).json({ success: true, message: 'Perusahaan berhasil ditambahkan.', data: company });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal menambahkan perusahaan.', error: error.message });
    }
};
export const updateCompany = async (req, res) => {
    try {
        const { id } = req.params;
        const authReq = req;
        const { name, address, sector, picName, contact, email, quota, statusCooperation, checkInTime, lateTolerance, checkOutTime } = req.body;
        if (authReq.user?.role === Role.COMPANY_SUPERVISOR) {
            const supervisor = await prisma.companySupervisor.findUnique({
                where: { id: authReq.user.companySupervisorId },
            });
            if (!supervisor || supervisor.companyId !== Number(id)) {
                res.status(403).json({ success: false, message: 'Anda hanya dapat mengubah jam kerja perusahaan tempat Anda bertugas.' });
                return;
            }
        }
        const company = await prisma.company.update({
            where: { id: Number(id) },
            data: {
                ...(name && { name }),
                ...(address && { address }),
                ...(sector && { sector }),
                ...(picName && { picName }),
                ...(contact && { contact }),
                ...(email && { email }),
                ...(quota !== undefined && { quota: Number(quota) }),
                ...(statusCooperation && { statusCooperation }),
                ...(checkInTime && { checkInTime }),
                ...(lateTolerance && { lateTolerance }),
                ...(checkOutTime && { checkOutTime }),
            },
        });
        res.json({ success: true, message: 'Perusahaan berhasil diperbarui.', data: company });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal memperbarui perusahaan.', error: error.message });
    }
};
export const deleteCompany = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.company.delete({ where: { id: Number(id) } });
        res.json({ success: true, message: 'Perusahaan berhasil dihapus.' });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal menghapus perusahaan. Pastikan tidak ada penempatan aktif yang terkait.', error: error.message });
    }
};
export const createCompanySupervisor = async (req, res) => {
    try {
        const { companyId, name, email, username, password, position, contact } = req.body;
        if (!companyId || !name || !email) {
            res.status(400).json({ success: false, message: 'ID Perusahaan, Nama, dan Email wajib diisi.' });
            return;
        }
        const finalUsername = username || email.split('@')[0];
        const finalPassword = password || 'dudi123';
        const hashedPassword = await bcrypt.hash(finalPassword, 10);
        const user = await prisma.user.create({
            data: {
                name,
                email,
                username: finalUsername,
                password: hashedPassword,
                role: Role.COMPANY_SUPERVISOR,
                phone: contact,
            },
        });
        const supervisor = await prisma.companySupervisor.create({
            data: {
                userId: user.id,
                companyId: Number(companyId),
                position: position || 'Pembimbing Lapangan DUDI',
                contact,
            },
            include: { user: true, company: true },
        });
        // Auto-link any existing unassigned placements at this company to this new mentor
        await prisma.placement.updateMany({
            where: {
                companyId: Number(companyId),
                companySupervisorId: null,
            },
            data: {
                companySupervisorId: supervisor.id,
            },
        });
        res.status(201).json({ success: true, message: 'Pembimbing Industri berhasil ditambahkan dan dihubungkan ke penempatan siswa.', data: supervisor });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal menambahkan pembimbing industri.', error: error.message });
    }
};
export const bulkImportCompanies = async (req, res) => {
    try {
        const { items } = req.body;
        if (!Array.isArray(items) || items.length === 0) {
            res.status(400).json({ success: false, message: 'Data perusahaan tidak boleh kosong.' });
            return;
        }
        let successCount = 0;
        let skippedCount = 0;
        const errors = [];
        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            const name = String(item.name || '').trim();
            const address = String(item.address || '-').trim();
            const sector = String(item.sector || 'Teknologi Informasi').trim();
            const picName = String(item.picName || 'HRD / Manager').trim();
            const contact = String(item.contact || '-').trim();
            const email = String(item.email || `info@${name.toLowerCase().replace(/[^a-z0-9]/g, '') || 'company'}.com`).trim().toLowerCase();
            const quota = Number(item.quota) || 5;
            if (!name) {
                skippedCount++;
                errors.push(`Baris ${i + 1}: Nama Perusahaan wajib diisi.`);
                continue;
            }
            try {
                await prisma.company.create({
                    data: {
                        name,
                        address,
                        sector,
                        picName,
                        contact,
                        email,
                        quota,
                        statusCooperation: 'AKTIF',
                    },
                });
                successCount++;
            }
            catch (err) {
                skippedCount++;
                errors.push(`Baris ${i + 1} (${name}): ${err.message}`);
            }
        }
        res.status(201).json({
            success: true,
            message: `Proses import selesai: ${successCount} berhasil dimasukkan, ${skippedCount} dilewati.`,
            data: { successCount, skippedCount, errors },
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal memproses import perusahaan.', error: error.message });
    }
};
export const bulkDeleteCompanies = async (req, res) => {
    try {
        const { ids } = req.body;
        if (!Array.isArray(ids) || ids.length === 0) {
            res.status(400).json({ success: false, message: 'Daftar ID perusahaan wajib diisi.' });
            return;
        }
        const companyIds = ids.map(Number);
        await prisma.company.deleteMany({
            where: { id: { in: companyIds } },
        });
        res.json({
            success: true,
            message: `Berhasil menghapus ${companyIds.length} perusahaan.`,
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal menghapus perusahaan massal. Pastikan tidak ada penempatan aktif yang terkait.', error: error.message });
    }
};
