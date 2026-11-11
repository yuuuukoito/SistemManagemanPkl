import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../config/prisma.js';
import { Role } from '@prisma/client';
export const login = async (req, res) => {
    try {
        const { identifier, password } = req.body;
        if (!identifier || !password) {
            res.status(400).json({ success: false, message: 'NIS, NISN, atau Username dan kata sandi wajib diisi.' });
            return;
        }
        const user = await prisma.user.findFirst({
            where: {
                OR: [
                    { email: identifier },
                    { username: identifier },
                    { studentProfile: { nis: identifier } },
                    { studentProfile: { nisn: identifier } },
                ],
            },
            include: {
                studentProfile: {
                    include: {
                        placements: {
                            where: { status: 'BERJALAN' },
                            include: {
                                company: true,
                                teacher: { include: { user: true } },
                                companySupervisor: { include: { user: true } },
                                period: true,
                            },
                        },
                    },
                },
                teacherProfile: true,
                companySupervisorProfile: {
                    include: {
                        company: true,
                    },
                },
            },
        });
        if (!user) {
            res.status(401).json({ success: false, message: 'NIS, NISN, atau Username tidak ditemukan.' });
            return;
        }
        if (!user.isActive) {
            res.status(403).json({ success: false, message: 'Akun Anda sedang dinonaktifkan oleh Administrator.' });
            return;
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            res.status(401).json({ success: false, message: 'Kata sandi tidak sesuai.' });
            return;
        }
        const secret = process.env.JWT_SECRET || 'supersecretkey_sistem_manajemen_pkl_rpl_2026';
        const token = jwt.sign({ id: user.id, email: user.email, username: user.username, role: user.role }, secret, { expiresIn: '7d' });
        // Exclude password from response
        const { password: _, ...userWithoutPassword } = user;
        res.json({
            success: true,
            message: 'Login berhasil.',
            data: {
                token,
                user: userWithoutPassword,
            },
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server saat login.', error: error.message });
    }
};
export const getMe = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Tidak terautentikasi.' });
            return;
        }
        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            include: {
                studentProfile: {
                    include: {
                        placements: {
                            include: {
                                company: true,
                                teacher: { include: { user: true } },
                                companySupervisor: { include: { user: true } },
                                period: true,
                            },
                        },
                    },
                },
                teacherProfile: {
                    include: {
                        placements: {
                            include: {
                                student: { include: { user: true } },
                                company: true,
                            },
                        },
                    },
                },
                companySupervisorProfile: {
                    include: {
                        company: true,
                        placements: {
                            include: {
                                student: { include: { user: true } },
                            },
                        },
                    },
                },
            },
        });
        if (!user) {
            res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
            return;
        }
        const { password: _, ...userWithoutPassword } = user;
        res.json({
            success: true,
            data: userWithoutPassword,
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal mengambil data profil.', error: error.message });
    }
};
export const updateProfile = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Tidak terautentikasi.' });
            return;
        }
        const { name, phone, oldPassword, newPassword } = req.body;
        const currentUser = await prisma.user.findUnique({ where: { id: req.user.id } });
        if (!currentUser) {
            res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
            return;
        }
        const updateData = {};
        if (name)
            updateData.name = name.trim();
        if (phone !== undefined)
            updateData.phone = phone.trim();
        if (newPassword && typeof newPassword === 'string' && newPassword.trim().length > 0) {
            if (currentUser.role === 'STUDENT' || req.user.role === 'STUDENT') {
                res.status(403).json({ success: false, message: 'Siswa tidak diizinkan mengubah kata sandi secara mandiri. Silakan hubungi Administrator.' });
                return;
            }
            if (!oldPassword) {
                res.status(400).json({ success: false, message: 'Password lama wajib disertakan untuk mengganti password.' });
                return;
            }
            const isMatch = await bcrypt.compare(oldPassword, currentUser.password);
            if (!isMatch) {
                res.status(400).json({ success: false, message: 'Password lama tidak sesuai.' });
                return;
            }
            updateData.password = await bcrypt.hash(newPassword.trim(), 10);
        }
        const updatedUser = await prisma.user.update({
            where: { id: req.user.id },
            data: updateData,
            select: {
                id: true,
                name: true,
                email: true,
                username: true,
                role: true,
                phone: true,
                avatar: true,
                isActive: true,
            },
        });
        // Synchronize phone with associated profile tables and system setting
        if (phone !== undefined) {
            const cleanPhone = phone.trim();
            // If administrator, update system-wide admin contact setting for login assistance
            if (currentUser.role === Role.SUPER_ADMIN || currentUser.role === Role.ADMIN_PKL) {
                await prisma.systemSetting.upsert({
                    where: { key: 'admin_phone' },
                    update: { value: cleanPhone },
                    create: { key: 'admin_phone', value: cleanPhone },
                });
            }
            // Synchronize to specific role profile contact field if exists
            if (currentUser.role === Role.TEACHER) {
                await prisma.teacher.updateMany({
                    where: { userId: currentUser.id },
                    data: { contact: cleanPhone },
                });
            }
            else if (currentUser.role === Role.COMPANY_SUPERVISOR) {
                await prisma.companySupervisor.updateMany({
                    where: { userId: currentUser.id },
                    data: { contact: cleanPhone },
                });
            }
            else if (currentUser.role === Role.STUDENT) {
                await prisma.student.updateMany({
                    where: { userId: currentUser.id },
                    data: { contact: cleanPhone },
                });
            }
        }
        res.json({
            success: true,
            message: 'Profil berhasil diperbarui.',
            data: updatedUser,
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal memperbarui profil.', error: error.message });
    }
};
export const getAdminContact = async (_req, res) => {
    try {
        // 1. Check if configured explicitly in SystemSetting
        const setting = await prisma.systemSetting.findUnique({
            where: { key: 'admin_phone' },
        });
        if (setting && setting.value && setting.value.trim().length > 0) {
            res.json({
                success: true,
                data: {
                    name: 'Administrator PKL',
                    phone: setting.value.trim(),
                },
            });
            return;
        }
        // 2. Fallback to active SUPER_ADMIN or ADMIN_PKL with non-empty phone
        const admin = await prisma.user.findFirst({
            where: {
                role: { in: [Role.SUPER_ADMIN, Role.ADMIN_PKL] },
                isActive: true,
                phone: { not: '' },
            },
            orderBy: { id: 'asc' },
            select: {
                name: true,
                phone: true,
            },
        });
        res.json({
            success: true,
            data: {
                name: admin?.name || 'Administrator PKL',
                phone: admin?.phone || '081234567890',
            },
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal memuat kontak admin.', error: error.message });
    }
};
export const getDemoAccounts = async (_req, res) => {
    try {
        const superAdmin = await prisma.user.findFirst({
            where: { role: Role.SUPER_ADMIN },
            select: { name: true, email: true, username: true, role: true },
        });
        const demoUsers = [
            {
                role: 'SUPER_ADMIN',
                name: superAdmin?.name || 'Super Administrator',
                email: superAdmin?.email || 'superadmin@smk.sch.id',
                pass: 'admin123',
                label: 'Super Admin Sistem',
            },
        ];
        res.json({
            success: true,
            data: demoUsers,
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal memuat akun demo.', error: error.message });
    }
};
