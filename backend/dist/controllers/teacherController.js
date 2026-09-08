import bcrypt from 'bcryptjs';
import prisma from '../config/prisma.js';
import { Role } from '@prisma/client';
export const getAllTeachers = async (req, res) => {
    try {
        const { search } = req.query;
        const where = {};
        if (search) {
            where.OR = [
                { nip: { contains: String(search) } },
                { position: { contains: String(search) } },
                { user: { name: { contains: String(search) } } },
                { user: { email: { contains: String(search) } } },
            ];
        }
        const teachers = await prisma.teacher.findMany({
            where,
            include: {
                user: { select: { id: true, name: true, email: true, username: true, phone: true, avatar: true, isActive: true } },
                placements: {
                    include: {
                        student: { include: { user: { select: { name: true } } } },
                        company: { select: { name: true } },
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        res.json({ success: true, data: teachers });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal mengambil data guru.', error: error.message });
    }
};
export const getTeacherById = async (req, res) => {
    try {
        const { id } = req.params;
        const teacher = await prisma.teacher.findUnique({
            where: { id: Number(id) },
            include: {
                user: true,
                placements: {
                    include: {
                        student: { include: { user: true } },
                        company: true,
                        period: true,
                        journals: { take: 5, orderBy: { date: 'desc' } },
                        attendance: { take: 5, orderBy: { date: 'desc' } },
                    },
                },
                monitorings: {
                    include: {
                        placement: { include: { student: { include: { user: true } }, company: true } },
                    },
                },
            },
        });
        if (!teacher) {
            res.status(404).json({ success: false, message: 'Data guru tidak ditemukan.' });
            return;
        }
        res.json({ success: true, data: teacher });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal mengambil detail guru.', error: error.message });
    }
};
export const createTeacher = async (req, res) => {
    try {
        const { name, email, username, password, nip, contact, position } = req.body;
        if (!name || !email || !nip) {
            res.status(400).json({ success: false, message: 'Nama, email, dan NIP wajib diisi.' });
            return;
        }
        const existingNIP = await prisma.teacher.findUnique({ where: { nip } });
        if (existingNIP) {
            res.status(400).json({ success: false, message: 'NIP sudah terdaftar.' });
            return;
        }
        const finalUsername = username || nip;
        const finalPassword = password || 'guru123';
        const hashedPassword = await bcrypt.hash(finalPassword, 10);
        const user = await prisma.user.create({
            data: {
                name,
                email,
                username: finalUsername,
                password: hashedPassword,
                role: Role.TEACHER,
                phone: contact,
            },
        });
        const teacher = await prisma.teacher.create({
            data: {
                userId: user.id,
                nip,
                contact,
                position,
            },
            include: { user: true },
        });
        // Auto-link any existing unassigned placements to this teacher
        await prisma.placement.updateMany({
            where: { teacherId: null },
            data: { teacherId: teacher.id },
        });
        res.status(201).json({ success: true, message: 'Data guru pembimbing berhasil ditambahkan dan dihubungkan ke penempatan siswa.', data: teacher });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal menambahkan guru.', error: error.message });
    }
};
export const updateTeacher = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, nip, contact, position } = req.body;
        const teacher = await prisma.teacher.findUnique({ where: { id: Number(id) } });
        if (!teacher) {
            res.status(404).json({ success: false, message: 'Data guru tidak ditemukan.' });
            return;
        }
        if (name || email || contact) {
            await prisma.user.update({
                where: { id: teacher.userId },
                data: {
                    ...(name && { name }),
                    ...(email && { email }),
                    ...(contact && { phone: contact }),
                },
            });
        }
        const updated = await prisma.teacher.update({
            where: { id: Number(id) },
            data: {
                ...(nip && { nip }),
                ...(contact && { contact }),
                ...(position && { position }),
            },
            include: { user: true },
        });
        res.json({ success: true, message: 'Data guru berhasil diperbarui.', data: updated });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal memperbarui data guru.', error: error.message });
    }
};
export const deleteTeacher = async (req, res) => {
    try {
        const { id } = req.params;
        const teacher = await prisma.teacher.findUnique({ where: { id: Number(id) } });
        if (!teacher) {
            res.status(404).json({ success: false, message: 'Data guru tidak ditemukan.' });
            return;
        }
        await prisma.user.delete({ where: { id: teacher.userId } });
        res.json({ success: true, message: 'Data guru berhasil dihapus.' });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal menghapus data guru.', error: error.message });
    }
};
export const bulkImportTeachers = async (req, res) => {
    try {
        const { items } = req.body;
        if (!Array.isArray(items) || items.length === 0) {
            res.status(400).json({ success: false, message: 'Data guru tidak boleh kosong.' });
            return;
        }
        const defaultPasswordHash = await bcrypt.hash('guru123', 10);
        let successCount = 0;
        let skippedCount = 0;
        const errors = [];
        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            const nip = String(item.nip || '').trim();
            const name = String(item.name || '').trim();
            const email = String(item.email || `${nip || 'guru' + i}@guru.smk.sch.id`).trim().toLowerCase();
            const contact = String(item.contact || '').trim();
            const position = String(item.position || 'Guru Pembimbing').trim();
            if (!nip || !name) {
                skippedCount++;
                errors.push(`Baris ${i + 1}: Nama dan NIP wajib diisi.`);
                continue;
            }
            const existingUser = await prisma.user.findFirst({
                where: { OR: [{ email }, { username: nip }] },
            });
            const existingTeacher = await prisma.teacher.findUnique({ where: { nip } });
            if (existingUser || existingTeacher) {
                skippedCount++;
                errors.push(`Baris ${i + 1} (${name}): NIP/Email ${nip} sudah ada.`);
                continue;
            }
            try {
                const user = await prisma.user.create({
                    data: {
                        name,
                        email,
                        username: nip,
                        password: defaultPasswordHash,
                        role: Role.TEACHER,
                        phone: contact,
                    },
                });
                await prisma.teacher.create({
                    data: {
                        userId: user.id,
                        nip,
                        contact,
                        position,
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
        res.status(500).json({ success: false, message: 'Gagal memproses import guru.', error: error.message });
    }
};
export const bulkDeleteTeachers = async (req, res) => {
    try {
        const { ids } = req.body;
        if (!Array.isArray(ids) || ids.length === 0) {
            res.status(400).json({ success: false, message: 'Daftar ID guru wajib diisi.' });
            return;
        }
        const teachers = await prisma.teacher.findMany({
            where: { id: { in: ids.map(Number) } },
            select: { userId: true },
        });
        const userIds = teachers.map((t) => t.userId);
        await prisma.user.deleteMany({
            where: { id: { in: userIds } },
        });
        res.json({
            success: true,
            message: `Berhasil menghapus ${userIds.length} data guru.`,
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal menghapus data guru massal.', error: error.message });
    }
};
