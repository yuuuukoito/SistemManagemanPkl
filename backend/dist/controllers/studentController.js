import bcrypt from 'bcryptjs';
import prisma from '../config/prisma.js';
import { Role } from '@prisma/client';
export const getAllStudents = async (req, res) => {
    try {
        const { search, className, major, status } = req.query;
        const where = {};
        if (className)
            where.className = String(className);
        if (major)
            where.major = String(major);
        if (status)
            where.status = String(status);
        if (search) {
            where.OR = [
                { nis: { contains: String(search) } },
                { nisn: { contains: String(search) } },
                { user: { name: { contains: String(search) } } },
                { user: { email: { contains: String(search) } } },
            ];
        }
        const students = await prisma.student.findMany({
            where,
            include: {
                user: {
                    select: { id: true, name: true, email: true, username: true, phone: true, avatar: true, isActive: true },
                },
                placements: {
                    include: {
                        company: true,
                        period: true,
                        teacher: { include: { user: { select: { name: true } } } },
                        companySupervisor: { include: { user: { select: { name: true } } } },
                    },
                    orderBy: { createdAt: 'desc' },
                },
            },
            orderBy: { className: 'asc' },
        });
        res.json({ success: true, data: students });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal mengambil data siswa.', error: error.message });
    }
};
export const getStudentById = async (req, res) => {
    try {
        const { id } = req.params;
        const student = await prisma.student.findUnique({
            where: { id: Number(id) },
            include: {
                user: true,
                placements: {
                    include: {
                        company: true,
                        period: true,
                        teacher: { include: { user: true } },
                        companySupervisor: { include: { user: true } },
                        attendance: { orderBy: { date: 'desc' }, take: 10 },
                        journals: { orderBy: { date: 'desc' }, take: 10 },
                        assessments: { include: { details: true } },
                        monitorings: true,
                    },
                },
            },
        });
        if (!student) {
            res.status(404).json({ success: false, message: 'Data siswa tidak ditemukan.' });
            return;
        }
        res.json({ success: true, data: student });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal mengambil detail siswa.', error: error.message });
    }
};
export const createStudent = async (req, res) => {
    try {
        const { name, email, username, password, nis, nisn, className, major, contact, address } = req.body;
        if (!name || !email || !nis || !nisn || !className || !major) {
            res.status(400).json({ success: false, message: 'Nama, email, NIS, NISN, kelas, dan jurusan wajib diisi.' });
            return;
        }
        const existingNIS = await prisma.student.findFirst({
            where: { OR: [{ nis }, { nisn }] },
        });
        if (existingNIS) {
            res.status(400).json({ success: false, message: 'NIS atau NISN sudah terdaftar.' });
            return;
        }
        const finalUsername = username || nis;
        const finalPassword = password || 'siswa123';
        const hashedPassword = await bcrypt.hash(finalPassword, 10);
        const user = await prisma.user.create({
            data: {
                name,
                email,
                username: finalUsername,
                password: hashedPassword,
                role: Role.STUDENT,
                phone: contact,
            },
        });
        const student = await prisma.student.create({
            data: {
                userId: user.id,
                nis,
                nisn,
                className,
                major,
                contact,
                address,
                status: 'AKTIF',
            },
            include: {
                user: true,
            },
        });
        res.status(201).json({ success: true, message: 'Data siswa berhasil ditambahkan.', data: student });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal menambahkan data siswa.', error: error.message });
    }
};
export const updateStudent = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, className, major, contact, address, status, nis, nisn } = req.body;
        const student = await prisma.student.findUnique({ where: { id: Number(id) } });
        if (!student) {
            res.status(404).json({ success: false, message: 'Data siswa tidak ditemukan.' });
            return;
        }
        if (name || email || contact) {
            await prisma.user.update({
                where: { id: student.userId },
                data: {
                    ...(name && { name }),
                    ...(email && { email }),
                    ...(contact && { phone: contact }),
                },
            });
        }
        const updatedStudent = await prisma.student.update({
            where: { id: Number(id) },
            data: {
                ...(nis && { nis }),
                ...(nisn && { nisn }),
                ...(className && { className }),
                ...(major && { major }),
                ...(contact && { contact }),
                ...(address && { address }),
                ...(status && { status }),
            },
            include: { user: true },
        });
        res.json({ success: true, message: 'Data siswa berhasil diperbarui.', data: updatedStudent });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal memperbarui data siswa.', error: error.message });
    }
};
export const deleteStudent = async (req, res) => {
    try {
        const { id } = req.params;
        const student = await prisma.student.findUnique({ where: { id: Number(id) } });
        if (!student) {
            res.status(404).json({ success: false, message: 'Data siswa tidak ditemukan.' });
            return;
        }
        // Deleting user will cascade delete student and placements
        await prisma.user.delete({ where: { id: student.userId } });
        res.json({ success: true, message: 'Data siswa berhasil dihapus.' });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal menghapus data siswa.', error: error.message });
    }
};
