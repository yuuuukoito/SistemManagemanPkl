import prisma from '../config/prisma.js';
import { EvaluatorType, Role } from '@prisma/client';
export const getAssessmentsByPlacement = async (req, res) => {
    try {
        const { placementId } = req.params;
        const assessments = await prisma.assessment.findMany({
            where: { placementId: Number(placementId) },
            include: {
                details: true,
            },
        });
        const placement = await prisma.placement.findUnique({
            where: { id: Number(placementId) },
            include: {
                student: { include: { user: true } },
                company: true,
                teacher: { include: { user: true } },
                companySupervisor: { include: { user: true } },
            },
        });
        // Calculate Combined Final Score (e.g., 40% School + 60% Industry)
        const teacherAssessment = assessments.find((a) => a.evaluatorType === EvaluatorType.TEACHER);
        const companyAssessment = assessments.find((a) => a.evaluatorType === EvaluatorType.COMPANY);
        let combinedScore = null;
        let finalPredicate = null;
        if (teacherAssessment && companyAssessment) {
            combinedScore = Number((teacherAssessment.finalScore * 0.4 + companyAssessment.finalScore * 0.6).toFixed(2));
        }
        else if (companyAssessment) {
            combinedScore = companyAssessment.finalScore;
        }
        else if (teacherAssessment) {
            combinedScore = teacherAssessment.finalScore;
        }
        if (combinedScore !== null) {
            if (combinedScore >= 90)
                finalPredicate = 'A (Sangat Baik)';
            else if (combinedScore >= 80)
                finalPredicate = 'B (Baik)';
            else if (combinedScore >= 70)
                finalPredicate = 'C (Cukup)';
            else
                finalPredicate = 'D (Kurang)';
        }
        res.json({
            success: true,
            data: {
                placement,
                assessments,
                combinedScore,
                finalPredicate,
            },
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal memuat data penilaian.', error: error.message });
    }
};
export const saveAssessment = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Tidak terautentikasi.' });
            return;
        }
        const { placementId, evaluatorType, feedback, details } = req.body;
        if (!placementId || !evaluatorType || !details || !Array.isArray(details) || details.length === 0) {
            res.status(400).json({ success: false, message: 'Data penilaian dan rincian aspek nilai wajib disertakan.' });
            return;
        }
        // Verify role matches evaluatorType
        if (evaluatorType === EvaluatorType.TEACHER && req.user.role !== Role.TEACHER && req.user.role !== Role.ADMIN_PKL && req.user.role !== Role.SUPER_ADMIN) {
            res.status(403).json({ success: false, message: 'Hanya Guru Pembimbing yang berhak mengisi penilaian sekolah.' });
            return;
        }
        if (evaluatorType === EvaluatorType.COMPANY && req.user.role !== Role.COMPANY_SUPERVISOR && req.user.role !== Role.ADMIN_PKL && req.user.role !== Role.SUPER_ADMIN) {
            res.status(403).json({ success: false, message: 'Hanya Pembimbing Industri yang berhak mengisi penilaian perusahaan.' });
            return;
        }
        // Calculate final weighted score
        let totalScoreTimesWeight = 0;
        let totalWeight = 0;
        for (const d of details) {
            const score = Number(d.score) || 0;
            const weight = Number(d.weight) || 1.0;
            totalScoreTimesWeight += score * weight;
            totalWeight += weight;
        }
        const finalScore = totalWeight > 0 ? Number((totalScoreTimesWeight / totalWeight).toFixed(2)) : 0;
        let predicate = 'C (Cukup)';
        if (finalScore >= 90)
            predicate = 'A (Sangat Baik)';
        else if (finalScore >= 80)
            predicate = 'B (Baik)';
        else if (finalScore >= 70)
            predicate = 'C (Cukup)';
        else
            predicate = 'D (Kurang)';
        // Upsert Assessment
        const existing = await prisma.assessment.findUnique({
            where: {
                placementId_evaluatorType: {
                    placementId: Number(placementId),
                    evaluatorType: evaluatorType,
                },
            },
        });
        let assessment;
        if (existing) {
            // Remove old details
            await prisma.assessmentDetail.deleteMany({ where: { assessmentId: existing.id } });
            assessment = await prisma.assessment.update({
                where: { id: existing.id },
                data: {
                    evaluatorUserId: req.user.id,
                    finalScore,
                    predicate,
                    feedback,
                    status: 'SUBMITTED',
                    details: {
                        create: details.map((d) => ({
                            aspectName: d.aspectName,
                            score: Number(d.score) || 0,
                            weight: Number(d.weight) || 1.0,
                            notes: d.notes || '',
                        })),
                    },
                },
                include: { details: true },
            });
        }
        else {
            assessment = await prisma.assessment.create({
                data: {
                    placementId: Number(placementId),
                    evaluatorType: evaluatorType,
                    evaluatorUserId: req.user.id,
                    finalScore,
                    predicate,
                    feedback,
                    status: 'SUBMITTED',
                    details: {
                        create: details.map((d) => ({
                            aspectName: d.aspectName,
                            score: Number(d.score) || 0,
                            weight: Number(d.weight) || 1.0,
                            notes: d.notes || '',
                        })),
                    },
                },
                include: { details: true },
            });
        }
        res.json({
            success: true,
            message: 'Penilaian berhasil disimpan.',
            data: assessment,
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal menyimpan penilaian.', error: error.message });
    }
};
