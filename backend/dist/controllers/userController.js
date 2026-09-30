import bcrypt from 'bcryptjs';
import prisma from '../config/prisma.js';
export const getAllUsers = async (req, res) => {
    try {
        const { role, search, isActive } = req.query;
        const where = {};
        if (role)
            where.role = role;
        if (isActive !== undefined)
            where.isActive = isActive === 'true';
        if (search) {
            where.OR = [
                { name: { contains: String(search) } },
                { email: { contains: String(search) } },
                { username: { contains: String(search) } },
            ];
        }
        const users = await prisma.user.findMany({
            where,
            select: {
                id: true,
                name: true,
                email: true,
                username: true,
                role: true,
                phone: true,
                avatar: true,
                isActive: true,
                createdAt: true,
                studentProfile: true,
                teacherProfile: true,
                companySupervisorProfile: { include: { company: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
        res.json({ success: true, data: users });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal mengambil data user.', error: error.message });
    }
};
export const createUser = async (req, res) => {
    try {
        const { name, email, username, password, role, phone } = req.body;
        if (!name || !username || !role) {
            res.status(400).json({ success: false, message: 'Nama, username, dan role wajib diisi.' });
            return;
        }
        const finalEmail = (email && email.trim()) ? email.trim().toLowerCase() : `${username.trim()}@local.smk`;
        const existingUser = await prisma.user.findFirst({
            where: {
                OR: [{ email: finalEmail }, { username: username.trim() }],
            },
        });
        if (existingUser) {
            res.status(400).json({ success: false, message: 'Username sudah terdaftar.' });
            return;
        }
        let defaultPasswordForRole = 'admin123';
        if (role === 'STUDENT')
            defaultPasswordForRole = 'siswa123';
        else if (role === 'TEACHER')
            defaultPasswordForRole = 'guru123';
        else if (role === 'COMPANY_SUPERVISOR')
            defaultPasswordForRole = 'dudi123';
        const finalPassword = (password && password.trim().length >= 6) ? password.trim() : defaultPasswordForRole;
        const hashedPassword = await bcrypt.hash(finalPassword, 10);
        const newUser = await prisma.user.create({
            data: {
                name,
                email: finalEmail,
                username: username.trim(),
                password: hashedPassword,
                role,
                phone,
            },
            select: {
                id: true,
                name: true,
                email: true,
                username: true,
                role: true,
                phone: true,
                isActive: true,
                createdAt: true,
            },
        });
        res.status(201).json({
            success: true,
            message: `User (${role}) berhasil dibuat dengan password awal "${finalPassword}".`,
            data: newUser,
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal membuat user baru.', error: error.message });
    }
};
export const resetPassword = async (req, res) => {
    try {
        const { id } = req.params;
        const { newPassword } = req.body;
        const user = await prisma.user.findUnique({ where: { id: Number(id) } });
        if (!user) {
            res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
            return;
        }
        let defaultPasswordForRole = 'admin123';
        if (user.role === 'STUDENT')
            defaultPasswordForRole = 'siswa123';
        else if (user.role === 'TEACHER')
            defaultPasswordForRole = 'guru123';
        else if (user.role === 'COMPANY_SUPERVISOR')
            defaultPasswordForRole = 'dudi123';
        const finalPassword = (newPassword && newPassword.trim().length >= 6)
            ? newPassword.trim()
            : defaultPasswordForRole;
        const hashedPassword = await bcrypt.hash(finalPassword, 10);
        await prisma.user.update({
            where: { id: Number(id) },
            data: { password: hashedPassword },
        });
        res.json({
            success: true,
            message: `Password berhasil direset ke "${finalPassword}".`,
            defaultPassword: finalPassword,
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal mereset password.', error: error.message });
    }
};
export const toggleUserStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await prisma.user.findUnique({ where: { id: Number(id) } });
        if (!user) {
            res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
            return;
        }
        const updated = await prisma.user.update({
            where: { id: Number(id) },
            data: { isActive: !user.isActive },
            select: { id: true, name: true, isActive: true },
        });
        res.json({
            success: true,
            message: `Status akun ${updated.name} berhasil diubah menjadi ${updated.isActive ? 'Aktif' : 'Non-Aktif'}.`,
            data: updated,
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal mengubah status user.', error: error.message });
    }
};
export const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.user.delete({ where: { id: Number(id) } });
        res.json({ success: true, message: 'User berhasil dihapus.' });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal menghapus user.', error: error.message });
    }
};
