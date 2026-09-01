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
        res.status(201).json({ success: true, message: 'Data guru pembimbing berhasil ditambahkan.', data: teacher });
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
