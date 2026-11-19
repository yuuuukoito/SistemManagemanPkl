import fs from 'fs';
import path from 'path';
import prisma from '../config/prisma.js';
import { JournalStatus, Role } from '@prisma/client';
// Get daily journals with filters
export const getAllJournals = async (req, res) => {
    try {
        const { studentId, placementId, status, startDate, endDate, search } = req.query;
        const where = {};
        if (req.user?.role === Role.STUDENT && req.user.studentId) {
            where.studentId = req.user.studentId;
        }
        else if (req.user?.role === Role.COMPANY_SUPERVISOR && req.user.companySupervisorId) {
            const supervisor = await prisma.companySupervisor.findUnique({
                where: { id: req.user.companySupervisorId },
            });
            if (supervisor?.companyId) {
                where.placement = { companyId: supervisor.companyId };
            }
            else {
                where.placement = { companySupervisorId: req.user.companySupervisorId };
            }
        }
        else if (req.user?.role === Role.TEACHER && req.user.teacherId) {
            where.placement = {
                OR: [
                    { teacherId: req.user.teacherId },
                    { teacherId: null },
                ],
            };
        }
        else if (studentId) {
            where.studentId = Number(studentId);
        }
        if (placementId)
            where.placementId = Number(placementId);
        if (status) {
            if (status === 'MENUNGGU_REVIEW') {
                if (req.user?.role === Role.TEACHER) {
                    where.teacherStatus = JournalStatus.MENUNGGU_REVIEW;
                }
                else if (req.user?.role === Role.COMPANY_SUPERVISOR) {
                    where.mentorStatus = JournalStatus.MENUNGGU_REVIEW;
                }
                else {
                    where.status = JournalStatus.MENUNGGU_REVIEW;
                }
            }
            else {
                if (req.user?.role === Role.TEACHER) {
                    where.teacherStatus = status;
                }
                else if (req.user?.role === Role.COMPANY_SUPERVISOR) {
                    where.mentorStatus = status;
                }
                else {
                    where.status = status;
                }
            }
        }
        else {
            // Default: exclude DRAFT journals for teachers and supervisors so unsubmitted draft journals don't appear in review list
            if (req.user?.role === Role.TEACHER) {
                where.teacherStatus = { not: JournalStatus.DRAFT };
            }
            else if (req.user?.role === Role.COMPANY_SUPERVISOR) {
                where.mentorStatus = { not: JournalStatus.DRAFT };
            }
        }
        if (startDate || endDate) {
            where.date = {};
            if (startDate)
                where.date.gte = new Date(String(startDate));
            if (endDate)
                where.date.lte = new Date(String(endDate));
        }
        if (search) {
            where.OR = [
                { activityTitle: { contains: String(search) } },
                { activityDesc: { contains: String(search) } },
            ];
        }
        const journals = await prisma.dailyJournal.findMany({
            where,
            include: {
                student: {
                    include: {
                        user: { select: { name: true, email: true, avatar: true } },
                    },
                },
                placement: {
                    include: {
                        company: { select: { name: true } },
                        teacher: { include: { user: { select: { name: true } } } },
                        companySupervisor: { include: { user: { select: { name: true } } } },
                    },
                },
                attachments: true,
                comments: {
                    include: {
                        user: { select: { id: true, name: true, role: true, avatar: true } },
                    },
                    orderBy: { createdAt: 'asc' },
                },
            },
            orderBy: [
                { date: 'desc' },
                { createdAt: 'desc' },
                { id: 'desc' },
            ],
        });
        res.json({ success: true, data: journals });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal memuat jurnal harian.', error: error.message });
    }
};
// Get single journal detail
export const getJournalById = async (req, res) => {
    try {
        const { id } = req.params;
        const journal = await prisma.dailyJournal.findUnique({
            where: { id: Number(id) },
            include: {
                student: { include: { user: true } },
                placement: {
                    include: {
                        company: true,
                        teacher: { include: { user: true } },
                        companySupervisor: { include: { user: true } },
                    },
                },
                attachments: true,
                comments: {
                    include: {
                        user: { select: { id: true, name: true, role: true, avatar: true } },
                    },
                    orderBy: { createdAt: 'asc' },
                },
            },
        });
        if (!journal) {
            res.status(404).json({ success: false, message: 'Jurnal tidak ditemukan.' });
            return;
        }
        res.json({ success: true, data: journal });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal mengambil detail jurnal.', error: error.message });
    }
};
// Create new daily journal (Student only)
export const createJournal = async (req, res) => {
    try {
        if (!req.user || !req.user.studentId) {
            res.status(400).json({ success: false, message: 'Hanya siswa yang dapat membuat jurnal harian.' });
            return;
        }
        const { date, startTime, endTime, activityTitle, activityDesc, results, obstacles, isDraft } = req.body;
        const files = req.files;
        if (!date || !activityTitle || !activityDesc) {
            res.status(400).json({ success: false, message: 'Tanggal, judul kegiatan, dan deskripsi kegiatan wajib diisi.' });
            return;
        }
        let placement = await prisma.placement.findFirst({
            where: {
                studentId: req.user.studentId,
                status: { in: ['BERJALAN', 'DISETUJUI', 'PENGAJUAN'] },
            },
            orderBy: { createdAt: 'desc' },
        });
        if (!placement) {
            placement = await prisma.placement.findFirst({
                where: { studentId: req.user.studentId },
                orderBy: { createdAt: 'desc' },
            });
        }
        if (!placement) {
            res.status(400).json({ success: false, message: 'Anda belum memiliki penempatan PKL aktif. Silakan hubungi koordinator PKL.' });
            return;
        }
        const targetDate = new Date(date);
        const dateOnly = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
        const status = isDraft === 'true' || isDraft === true ? JournalStatus.DRAFT : JournalStatus.MENUNGGU_REVIEW;
        const journal = await prisma.dailyJournal.create({
            data: {
                placementId: placement.id,
                studentId: req.user.studentId,
                date: dateOnly,
                startTime: startTime || '08:00',
                endTime: endTime || '17:00',
                activityTitle,
                activityDesc,
                results: results || '',
                obstacles: obstacles || '',
                status,
                teacherStatus: status,
                mentorStatus: status,
            },
        });
        // Handle uploaded documentation photos/files
        if (files && files.length > 0) {
            const attachmentsData = files.map((file) => ({
                journalId: journal.id,
                filePath: `/uploads/${file.filename}`,
                fileType: file.mimetype,
                fileName: file.originalname,
                caption: 'Dokumentasi Aktivitas',
            }));
            await prisma.journalAttachment.createMany({
                data: attachmentsData,
            });
        }
        // Notify teacher, mentor, admins, and student if submitted
        if (status === JournalStatus.MENUNGGU_REVIEW) {
            // 1. Confirmation notification for the student
            await prisma.notification.create({
                data: {
                    userId: req.user.id,
                    title: 'Jurnal Berhasil Dikirim',
                    message: `Jurnal harian Anda tanggal ${dateOnly.toISOString().split('T')[0]} ("${activityTitle}") berhasil dikirim dan menunggu review.`,
                    type: 'SUCCESS',
                    link: '/siswa/jurnal',
                },
            });
            const recipientUserIds = new Set();
            // 2. Teacher pembimbing penempatan
            if (placement.teacherId) {
                const teacher = await prisma.teacher.findUnique({ where: { id: placement.teacherId } });
                if (teacher)
                    recipientUserIds.add(teacher.userId);
            }
            // 3. Mentor DUDI pembimbing penempatan (Kirim ke supervisor spesifik dan seluruh mentor perusahaan)
            if (placement.companySupervisorId) {
                const supervisor = await prisma.companySupervisor.findUnique({ where: { id: placement.companySupervisorId } });
                if (supervisor)
                    recipientUserIds.add(supervisor.userId);
            }
            if (placement.companyId) {
                const supervisors = await prisma.companySupervisor.findMany({
                    where: { companyId: placement.companyId },
                    select: { userId: true },
                });
                supervisors.forEach((s) => recipientUserIds.add(s.userId));
            }
            if (req.user.id)
                recipientUserIds.delete(req.user.id);
            const recipientUsers = await prisma.user.findMany({
                where: { id: { in: Array.from(recipientUserIds) } },
                select: { id: true, role: true },
            });
            const roleMap = new Map(recipientUsers.map((u) => [u.id, u.role]));
            const notificationsData = Array.from(recipientUserIds).map((userId) => {
                const userRole = roleMap.get(userId);
                const link = userRole === 'COMPANY_SUPERVISOR' ? '/industri/jurnal' : `/guru/review-jurnal/${journal.id}`;
                return {
                    userId,
                    title: 'Jurnal Siswa Baru',
                    message: `${req.user?.name} mengunggah jurnal harian baru: "${activityTitle}"`,
                    type: 'INFO',
                    link,
                };
            });
            if (notificationsData.length > 0) {
                await prisma.notification.createMany({
                    data: notificationsData,
                });
            }
        }
        res.status(201).json({
            success: true,
            message: status === JournalStatus.DRAFT ? 'Jurnal berhasil disimpan sebagai draf.' : 'Jurnal berhasil dikirim untuk direview.',
            data: journal,
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal membuat jurnal.', error: error.message });
    }
};
// Update journal
export const updateJournal = async (req, res) => {
    try {
        const { id } = req.params;
        const { date, startTime, endTime, activityTitle, activityDesc, results, obstacles, isDraft } = req.body;
        const files = req.files;
        const existingJournal = await prisma.dailyJournal.findUnique({
            where: { id: Number(id) },
            include: {
                placement: true,
            },
        });
        if (!existingJournal) {
            res.status(404).json({ success: false, message: 'Jurnal tidak ditemukan.' });
            return;
        }
        // Check ownership if student
        if (req.user?.role === Role.STUDENT && existingJournal.studentId !== req.user.studentId) {
            res.status(403).json({ success: false, message: 'Anda tidak memiliki hak mengubah jurnal ini.' });
            return;
        }
        let status = existingJournal.status;
        let teacherStatus = existingJournal.teacherStatus;
        let mentorStatus = existingJournal.mentorStatus;
        if (isDraft === 'false' || isDraft === false) {
            status = JournalStatus.MENUNGGU_REVIEW;
            teacherStatus = JournalStatus.MENUNGGU_REVIEW;
            mentorStatus = JournalStatus.MENUNGGU_REVIEW;
        }
        const updated = await prisma.dailyJournal.update({
            where: { id: Number(id) },
            data: {
                ...(date && { date: new Date(date) }),
                ...(startTime && { startTime }),
                ...(endTime && { endTime }),
                ...(activityTitle && { activityTitle }),
                ...(activityDesc && { activityDesc }),
                ...(results !== undefined && { results }),
                ...(obstacles !== undefined && { obstacles }),
                status,
                teacherStatus,
                mentorStatus,
            },
        });
        if (files && files.length > 0) {
            const attachmentsData = files.map((file) => ({
                journalId: updated.id,
                filePath: `/uploads/${file.filename}`,
                fileType: file.mimetype,
                fileName: file.originalname,
                caption: 'Dokumentasi Tambahan',
            }));
            await prisma.journalAttachment.createMany({
                data: attachmentsData,
            });
        }
        // Notify teacher, mentor, admins, and student if submitted
        if (status === JournalStatus.MENUNGGU_REVIEW && existingJournal.status !== JournalStatus.MENUNGGU_REVIEW) {
            if (req.user?.id) {
                await prisma.notification.create({
                    data: {
                        userId: req.user.id,
                        title: 'Jurnal Berhasil Dikirim',
                        message: `Jurnal harian Anda ("${activityTitle || existingJournal.activityTitle}") berhasil dikirim untuk direview.`,
                        type: 'SUCCESS',
                        link: '/siswa/jurnal',
                    },
                });
            }
            const recipientUserIds = new Set();
            if (existingJournal.placement?.teacherId) {
                const teacher = await prisma.teacher.findUnique({ where: { id: existingJournal.placement.teacherId } });
                if (teacher)
                    recipientUserIds.add(teacher.userId);
            }
            else {
                const teachers = await prisma.teacher.findMany({ select: { userId: true } });
                teachers.forEach((t) => recipientUserIds.add(t.userId));
            }
            if (existingJournal.placement?.companySupervisorId) {
                const supervisor = await prisma.companySupervisor.findUnique({ where: { id: existingJournal.placement.companySupervisorId } });
                if (supervisor)
                    recipientUserIds.add(supervisor.userId);
            }
            if (existingJournal.placement?.companyId) {
                const supervisors = await prisma.companySupervisor.findMany({
                    where: { companyId: existingJournal.placement.companyId },
                    select: { userId: true },
                });
                supervisors.forEach((s) => recipientUserIds.add(s.userId));
            }
            if (req.user?.id)
                recipientUserIds.delete(req.user.id);
            const recipientUsers = await prisma.user.findMany({
                where: { id: { in: Array.from(recipientUserIds) } },
                select: { id: true, role: true },
            });
            const roleMap = new Map(recipientUsers.map((u) => [u.id, u.role]));
            const notificationsData = Array.from(recipientUserIds).map((userId) => {
                const userRole = roleMap.get(userId);
                const link = userRole === 'COMPANY_SUPERVISOR' ? '/industri/jurnal' : `/guru/review-jurnal/${updated.id}`;
                return {
                    userId,
                    title: 'Jurnal Siswa Menunggu Review',
                    message: `${req.user?.name} mengunggah/memperbarui jurnal harian: "${activityTitle || existingJournal.activityTitle}"`,
                    type: 'INFO',
                    link,
                };
            });
            if (notificationsData.length > 0) {
                await prisma.notification.createMany({
                    data: notificationsData,
                });
            }
        }
        res.json({ success: true, message: 'Jurnal berhasil diperbarui.', data: updated });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal memperbarui jurnal.', error: error.message });
    }
};
// Review Journal Status (Approve / Request Revision)
export const reviewJournal = async (req, res) => {
    try {
        const { id } = req.params;
        const { status: reviewStatus, comment, targetRole } = req.body;
        if (!reviewStatus || ![JournalStatus.DISETUJUI, JournalStatus.PERLU_REVISI].includes(reviewStatus)) {
            res.status(400).json({ success: false, message: 'Status review harus DISETUJUI atau PERLU_REVISI.' });
            return;
        }
        const journal = await prisma.dailyJournal.findUnique({
            where: { id: Number(id) },
            include: {
                student: { include: { user: true } },
            },
        });
        if (!journal) {
            res.status(404).json({ success: false, message: 'Jurnal tidak ditemukan.' });
            return;
        }
        let newTeacherStatus = journal.teacherStatus;
        let newMentorStatus = journal.mentorStatus;
        let reviewerTitle = 'Guru Pembimbing';
        if (req.user?.role === Role.TEACHER) {
            newTeacherStatus = reviewStatus;
            reviewerTitle = 'Guru Pembimbing';
        }
        else if (req.user?.role === Role.COMPANY_SUPERVISOR) {
            newMentorStatus = reviewStatus;
            reviewerTitle = 'Mentor Industri (DUDI)';
        }
        else {
            // Super Admin or Admin PKL
            if (targetRole === 'MENTOR') {
                newMentorStatus = reviewStatus;
                reviewerTitle = 'Mentor Industri (DUDI)';
            }
            else if (targetRole === 'TEACHER') {
                newTeacherStatus = reviewStatus;
                reviewerTitle = 'Guru Pembimbing';
            }
            else {
                // Default update both or update teacher
                newTeacherStatus = reviewStatus;
                newMentorStatus = reviewStatus;
                reviewerTitle = 'Admin PKL';
            }
        }
        // Determine overall status
        let overallStatus = JournalStatus.MENUNGGU_REVIEW;
        if (newTeacherStatus === JournalStatus.DISETUJUI && newMentorStatus === JournalStatus.DISETUJUI) {
            overallStatus = JournalStatus.DISETUJUI;
        }
        else if (newTeacherStatus === JournalStatus.PERLU_REVISI || newMentorStatus === JournalStatus.PERLU_REVISI) {
            overallStatus = JournalStatus.PERLU_REVISI;
        }
        else {
            overallStatus = JournalStatus.MENUNGGU_REVIEW;
        }
        const updated = await prisma.dailyJournal.update({
            where: { id: Number(id) },
            data: {
                status: overallStatus,
                teacherStatus: newTeacherStatus,
                mentorStatus: newMentorStatus,
            },
        });
        // Add review comment if provided
        if (comment && req.user) {
            await prisma.journalComment.create({
                data: {
                    journalId: Number(id),
                    userId: req.user.id,
                    comment,
                },
            });
        }
        // Notify student
        await prisma.notification.create({
            data: {
                userId: journal.student.userId,
                title: reviewStatus === JournalStatus.DISETUJUI ? `Jurnal Disetujui ${reviewerTitle}` : `Jurnal Perlu Revisi (${reviewerTitle})`,
                message: `Jurnal tanggal ${journal.date.toISOString().split('T')[0]} telah ${reviewStatus === JournalStatus.DISETUJUI ? 'disetujui' : 'diminta revisi'} oleh ${reviewerTitle} (${req.user?.name}).`,
                type: reviewStatus === JournalStatus.DISETUJUI ? 'SUCCESS' : 'WARNING',
                link: `/siswa/jurnal`,
            },
        });
        res.json({
            success: true,
            message: `Status review jurnal berhasil diperbarui oleh ${reviewerTitle}.`,
            data: updated,
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal mereview jurnal.', error: error.message });
    }
};
// Add comment to journal
export const addJournalComment = async (req, res) => {
    try {
        const { id } = req.params;
        const { comment } = req.body;
        if (!comment) {
            res.status(400).json({ success: false, message: 'Isi komentar tidak boleh kosong.' });
            return;
        }
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Tidak terautentikasi.' });
            return;
        }
        const newComment = await prisma.journalComment.create({
            data: {
                journalId: Number(id),
                userId: req.user.id,
                comment,
            },
            include: {
                user: { select: { id: true, name: true, role: true, avatar: true } },
            },
        });
        res.status(201).json({ success: true, message: 'Komentar berhasil ditambahkan.', data: newComment });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal menambahkan komentar.', error: error.message });
    }
};
// Delete journal attachment file and database record
export const deleteJournalAttachment = async (req, res) => {
    try {
        const { attachmentId } = req.params;
        const attachment = await prisma.journalAttachment.findUnique({
            where: { id: Number(attachmentId) },
            include: {
                journal: true,
            },
        });
        if (!attachment) {
            res.status(404).json({ success: false, message: 'Lampiran tidak ditemukan.' });
            return;
        }
        // Check ownership if student
        if (req.user?.role === Role.STUDENT && attachment.journal.studentId !== req.user.studentId) {
            res.status(403).json({ success: false, message: 'Anda tidak berhak menghapus lampiran ini.' });
            return;
        }
        // Delete file from disk if it exists
        if (attachment.filePath) {
            const fullPath = path.join(process.cwd(), attachment.filePath.startsWith('/') ? attachment.filePath.substring(1) : attachment.filePath);
            if (fs.existsSync(fullPath)) {
                fs.unlinkSync(fullPath);
            }
        }
        await prisma.journalAttachment.delete({
            where: { id: Number(attachmentId) },
        });
        res.json({ success: true, message: 'Lampiran berhasil dihapus.' });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal menghapus lampiran.', error: error.message });
    }
};
// Delete daily journal
export const deleteJournal = async (req, res) => {
    try {
        const { id } = req.params;
        const journal = await prisma.dailyJournal.findUnique({
            where: { id: Number(id) },
            include: {
                attachments: true,
            },
        });
        if (!journal) {
            res.status(404).json({ success: false, message: 'Jurnal tidak ditemukan.' });
            return;
        }
        // Check ownership if student
        if (req.user?.role === Role.STUDENT && journal.studentId !== req.user.studentId) {
            res.status(403).json({ success: false, message: 'Anda tidak berhak menghapus jurnal ini.' });
            return;
        }
        // Delete attachment files from disk
        if (journal.attachments && journal.attachments.length > 0) {
            for (const att of journal.attachments) {
                if (att.filePath) {
                    const fullPath = path.join(process.cwd(), att.filePath.startsWith('/') ? att.filePath.substring(1) : att.filePath);
                    if (fs.existsSync(fullPath)) {
                        fs.unlinkSync(fullPath);
                    }
                }
            }
        }
        await prisma.dailyJournal.delete({
            where: { id: Number(id) },
        });
        res.json({ success: true, message: 'Jurnal berhasil dihapus.' });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal menghapus jurnal.', error: error.message });
    }
};
