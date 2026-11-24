import { Response } from 'express';
import prisma from '../config/prisma.js';
import { AuthRequest } from '../middleware/auth.js';
import { EvaluatorType, Role } from '@prisma/client';

export const getAssessmentsByPlacement = async (req: AuthRequest, res: Response): Promise<void> => {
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
        period: true,
      },
    });

    // Calculate Combined Final Score (e.g., 40% School + 60% Industry)
    const teacherAssessment = assessments.find((a) => a.evaluatorType === EvaluatorType.TEACHER);
    const companyAssessment = assessments.find((a) => a.evaluatorType === EvaluatorType.COMPANY);

    let combinedScore: number | null = null;
    let finalPredicate: string | null = null;

    if (teacherAssessment && companyAssessment) {
      combinedScore = Number((teacherAssessment.finalScore * 0.4 + companyAssessment.finalScore * 0.6).toFixed(2));
    } else if (companyAssessment) {
      combinedScore = companyAssessment.finalScore;
    } else if (teacherAssessment) {
      combinedScore = teacherAssessment.finalScore;
    }

    if (combinedScore !== null) {
      if (combinedScore >= 90) finalPredicate = 'A (Sangat Baik)';
      else if (combinedScore >= 80) finalPredicate = 'B (Baik)';
      else if (combinedScore >= 70) finalPredicate = 'C (Cukup)';
      else finalPredicate = 'D (Kurang)';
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
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Gagal memuat data penilaian.', error: error.message });
  }
};

export const saveAssessment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Tidak terautentikasi.' });
      return;
    }

    const { placementId, evaluatorType, feedback, details, hardSkills, softSkills, notes, applyToAllPlacements } = req.body;

    let evalType = evaluatorType;
    if (!evalType) {
      if (req.user.role === Role.COMPANY_SUPERVISOR) {
        evalType = EvaluatorType.COMPANY;
      } else if (req.user.role === Role.TEACHER) {
        evalType = EvaluatorType.TEACHER;
      } else {
        evalType = EvaluatorType.COMPANY;
      }
    }

    let parsedDetails = Array.isArray(details) ? details : [];
    if (parsedDetails.length === 0 && (hardSkills || softSkills)) {
      const hs = Array.isArray(hardSkills) ? hardSkills : [];
      const ss = Array.isArray(softSkills) ? softSkills : [];
      parsedDetails = [
        ...hs.map((h: any) => ({
          aspectName: `[Hard Skill] ${h.name || h.aspectName || 'Kompetensi Teknis'}`,
          score: Number(h.score) || 0,
          weight: 1.0,
          notes: h.desc || h.notes || '',
        })),
        ...ss.map((s: any) => ({
          aspectName: `[Soft Skill] ${s.name || s.aspectName || 'Sikap Kerja'}`,
          score: Number(s.score) || 0,
          weight: 1.0,
          notes: s.desc || s.notes || '',
        })),
      ];
    }

    if (!placementId || !evalType || parsedDetails.length === 0) {
      res.status(400).json({ success: false, message: 'Data penilaian dan rincian aspek nilai wajib disertakan.' });
      return;
    }

    // Verify role matches evaluatorType
    if (evalType === EvaluatorType.TEACHER && req.user.role !== Role.TEACHER && req.user.role !== Role.ADMIN_PKL && req.user.role !== Role.SUPER_ADMIN) {
      res.status(403).json({ success: false, message: 'Hanya Guru Pembimbing yang berhak mengisi penilaian sekolah.' });
      return;
    }
    if (evalType === EvaluatorType.COMPANY && req.user.role !== Role.COMPANY_SUPERVISOR && req.user.role !== Role.ADMIN_PKL && req.user.role !== Role.SUPER_ADMIN) {
      res.status(403).json({ success: false, message: 'Hanya Pembimbing Industri yang berhak mengisi penilaian perusahaan.' });
      return;
    }

    const finalFeedback = feedback || notes || '';

    // Calculate final weighted score
    let totalScoreTimesWeight = 0;
    let totalWeight = 0;
    for (const d of parsedDetails) {
      const score = Number(d.score) || 0;
      const weight = Number(d.weight) || 1.0;
      totalScoreTimesWeight += score * weight;
      totalWeight += weight;
    }
    const finalScore = totalWeight > 0 ? Number((totalScoreTimesWeight / totalWeight).toFixed(2)) : 0;

    let predicate = 'C (Cukup)';
    if (finalScore >= 90) predicate = 'A (Sangat Baik)';
    else if (finalScore >= 80) predicate = 'B (Baik)';
    else if (finalScore >= 70) predicate = 'C (Cukup)';
    else predicate = 'D (Kurang)';

    // Upsert Assessment
    const existing = await prisma.assessment.findUnique({
      where: {
        placementId_evaluatorType: {
          placementId: Number(placementId),
          evaluatorType: evalType as EvaluatorType,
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
          feedback: finalFeedback,
          status: 'SUBMITTED',
          details: {
            create: parsedDetails.map((d: any) => ({
              aspectName: d.aspectName,
              score: Number(d.score) || 0,
              weight: Number(d.weight) || 1.0,
              notes: d.notes || '',
            })),
          },
        },
        include: { details: true },
      });
    } else {
      assessment = await prisma.assessment.create({
        data: {
          placementId: Number(placementId),
          evaluatorType: evalType as EvaluatorType,
          evaluatorUserId: req.user.id,
          finalScore,
          predicate,
          feedback: finalFeedback,
          status: 'SUBMITTED',
          details: {
            create: parsedDetails.map((d: any) => ({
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

    // Jika Admin mencentang "Terapkan susunan aspek ini ke semua siswa"
    if (applyToAllPlacements && (req.user.role === Role.SUPER_ADMIN || req.user.role === Role.ADMIN_PKL)) {
      await syncAspectsToAllPlacements(evalType as EvaluatorType, parsedDetails, req.user.id);
    }

    res.json({
      success: true,
      message: applyToAllPlacements
        ? 'Penilaian berhasil disimpan dan susunan aspek berhasil diterapkan ke semua siswa!'
        : 'Penilaian berhasil disimpan.',
      data: assessment,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Gagal menyimpan penilaian.', error: error.message });
  }
};

/**
 * Sinkronisasi susunan aspek penilaian ke seluruh siswa penempatan PKL
 * Mempertahankan nilai siswa yang sudah ada, dan menambahkan aspek baru dengan skor bawaan.
 */
async function syncAspectsToAllPlacements(evaluatorType: EvaluatorType, aspects: any[], evaluatorUserId: number) {
  const placements = await prisma.placement.findMany({ select: { id: true } });

  for (const p of placements) {
    const existing = await prisma.assessment.findUnique({
      where: {
        placementId_evaluatorType: {
          placementId: p.id,
          evaluatorType,
        },
      },
      include: { details: true },
    });

    if (existing) {
      // Pertahankan skor aspek lama yang namanya sama, dan tambahkan aspek baru
      const mergedDetails = aspects.map((asp: any) => {
        const matchingExisting = existing.details.find(
          (d) => d.aspectName.trim().toLowerCase() === asp.aspectName.trim().toLowerCase()
        );
        return {
          aspectName: asp.aspectName.trim(),
          score: matchingExisting ? matchingExisting.score : (Number(asp.score) || 85),
          weight: Number(asp.weight) || 1.0,
          notes: asp.notes || matchingExisting?.notes || '',
        };
      });

      let totalW = 0;
      let totalS = 0;
      mergedDetails.forEach((d) => {
        totalS += d.score * d.weight;
        totalW += d.weight;
      });
      const finalScore = totalW > 0 ? Number((totalS / totalW).toFixed(2)) : 0;
      let predicate = 'C (Cukup)';
      if (finalScore >= 90) predicate = 'A (Sangat Baik)';
      else if (finalScore >= 80) predicate = 'B (Baik)';
      else if (finalScore >= 70) predicate = 'C (Cukup)';
      else predicate = 'D (Kurang)';

      await prisma.assessmentDetail.deleteMany({ where: { assessmentId: existing.id } });
      await prisma.assessment.update({
        where: { id: existing.id },
        data: {
          finalScore,
          predicate,
          details: {
            create: mergedDetails,
          },
        },
      });
    } else {
      let totalW = 0;
      let totalS = 0;
      aspects.forEach((d: any) => {
        const sc = Number(d.score) || 85;
        const wt = Number(d.weight) || 1.0;
        totalS += sc * wt;
        totalW += wt;
      });
      const finalScore = totalW > 0 ? Number((totalS / totalW).toFixed(2)) : 0;
      let predicate = 'C (Cukup)';
      if (finalScore >= 90) predicate = 'A (Sangat Baik)';
      else if (finalScore >= 80) predicate = 'B (Baik)';
      else if (finalScore >= 70) predicate = 'C (Cukup)';
      else predicate = 'D (Kurang)';

      await prisma.assessment.create({
        data: {
          placementId: p.id,
          evaluatorType,
          evaluatorUserId,
          finalScore,
          predicate,
          status: 'SUBMITTED',
          details: {
            create: aspects.map((asp: any) => ({
              aspectName: asp.aspectName.trim(),
              score: Number(asp.score) || 85,
              weight: Number(asp.weight) || 1.0,
              notes: asp.notes || '',
            })),
          },
        },
      });
    }
  }
}

/**
 * Mengambil template standar rubrik penilaian sekolah & industri
 */
export const getGlobalRubricTemplate = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const setting = await prisma.systemSetting.findUnique({
      where: { key: 'assessment_rubric_template' },
    });

    if (setting && setting.value) {
      try {
        const parsed = JSON.parse(setting.value);
        res.json({ success: true, data: parsed });
        return;
      } catch (err) {
        // Fallback below
      }
    }

    // Default template jika belum pernah disimpan
    const defaultData = {
      teacherAspects: [
        { aspectName: 'Kedisiplinan & Presensi Kehadiran', score: 85, weight: 1.0, notes: 'Kehadiran dan kepatuhan jam kerja DUDI' },
        { aspectName: 'Kelengkapan & Ketepatan Jurnal Harian', score: 85, weight: 1.0, notes: 'Ketertiban mengisi logbook harian' },
        { aspectName: 'Sikap, Etika & Komunikasi', score: 85, weight: 1.0, notes: 'Santun, beretika, dan komunikatif di industri' },
        { aspectName: 'Penyusunan Naskah Laporan Akhir PKL', score: 85, weight: 1.0, notes: 'Struktur dan kelengkapan dokumentasi' },
      ],
      companyAspects: [
        { aspectName: '[Hard Skill] Penguasaan Alat & SOP Industri', score: 85, weight: 1.0, notes: 'Keterampilan operasional & K3' },
        { aspectName: '[Hard Skill] Kualitas & Hasil Kerja Lapangan', score: 85, weight: 1.0, notes: 'Akurasi dan standar mutu pekerjaan' },
        { aspectName: '[Soft Skill] Kedisiplinan & Sikap Kerja', score: 85, weight: 1.0, notes: 'Ketepatan waktu dan komitmen kerja' },
        { aspectName: '[Soft Skill] Inisiatif & Kerjasama Tim', score: 85, weight: 1.0, notes: 'Proaktif dan kolaboratif dengan tim' },
      ],
    };

    res.json({ success: true, data: defaultData });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Gagal memuat template rubrik.', error: error.message });
  }
};

/**
 * Menyimpan template standar rubrik global dan opsi menerapkan serentak ke semua siswa
 */
export const saveGlobalRubricTemplate = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || (req.user.role !== Role.SUPER_ADMIN && req.user.role !== Role.ADMIN_PKL)) {
      res.status(403).json({ success: false, message: 'Hanya Admin yang berhak mengatur rubrik global.' });
      return;
    }

    const { teacherAspects, companyAspects, applyToAllPlacements } = req.body;

    const dataToSave = {
      teacherAspects: Array.isArray(teacherAspects) ? teacherAspects : [],
      companyAspects: Array.isArray(companyAspects) ? companyAspects : [],
    };

    await prisma.systemSetting.upsert({
      where: { key: 'assessment_rubric_template' },
      update: { value: JSON.stringify(dataToSave) },
      create: { key: 'assessment_rubric_template', value: JSON.stringify(dataToSave) },
    });

    if (applyToAllPlacements) {
      if (dataToSave.teacherAspects.length > 0) {
        await syncAspectsToAllPlacements(EvaluatorType.TEACHER, dataToSave.teacherAspects, req.user.id);
      }
      if (dataToSave.companyAspects.length > 0) {
        await syncAspectsToAllPlacements(EvaluatorType.COMPANY, dataToSave.companyAspects, req.user.id);
      }
    }

    res.json({
      success: true,
      message: applyToAllPlacements
        ? 'Standar rubrik berhasil disimpan dan diterapkan serentak ke seluruh siswa!'
        : 'Standar rubrik berhasil disimpan sebagai template baku.',
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Gagal menyimpan template rubrik global.', error: error.message });
  }
};
