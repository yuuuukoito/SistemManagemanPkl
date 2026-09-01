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
        const { name, address, sector, picName, contact, email, quota, statusCooperation } = req.body;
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
        const { name, address, sector, picName, contact, email, quota, statusCooperation } = req.body;
        const company = await prisma.company.update({
            where: { id: Number(id) },
            data: {
                name,
                address,
                sector,
                picName,
                contact,
                email,
                quota: Number(quota),
                statusCooperation,
            },
        });
        res.json({ success: true, message: 'Data perusahaan berhasil diperbarui.', data: company });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal memperbarui data perusahaan.', error: error.message });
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
        res.status(201).json({ success: true, message: 'Pembimbing Industri berhasil ditambahkan.', data: supervisor });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal menambahkan pembimbing industri.', error: error.message });
    }
};
