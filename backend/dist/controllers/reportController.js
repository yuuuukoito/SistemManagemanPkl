import PDFDocument from 'pdfkit';
import prisma from '../config/prisma.js';
import { EvaluatorType } from '@prisma/client';
export const getRecapData = async (req, res) => {
    try {
        const { periodId } = req.query;
        const where = {};
        if (periodId)
            where.periodId = Number(periodId);
        const placements = await prisma.placement.findMany({
            where,
            include: {
                student: { include: { user: true } },
                company: true,
                teacher: { include: { user: true } },
                companySupervisor: { include: { user: true } },
                period: true,
                attendance: true,
                journals: true,
                assessments: { include: { details: true } },
            },
        });
        const recap = placements.map((p) => {
            const totalAttendance = p.attendance.length;
            const hadir = p.attendance.filter((a) => a.status === 'HADIR').length;
            const terlambat = p.attendance.filter((a) => a.status === 'TERLAMBAT').length;
            const izin = p.attendance.filter((a) => a.status === 'IZIN').length;
            const sakit = p.attendance.filter((a) => a.status === 'SAKIT').length;
            const alpa = p.attendance.filter((a) => a.status === 'ALPA').length;
            const totalJournals = p.journals.length;
            const approvedJournals = p.journals.filter((j) => j.status === 'DISETUJUI').length;
            const teacherAssessment = p.assessments.find((a) => a.evaluatorType === EvaluatorType.TEACHER);
            const companyAssessment = p.assessments.find((a) => a.evaluatorType === EvaluatorType.COMPANY);
            let finalScore = 0;
            if (teacherAssessment && companyAssessment) {
                finalScore = Number((teacherAssessment.finalScore * 0.4 + companyAssessment.finalScore * 0.6).toFixed(2));
            }
            else if (companyAssessment) {
                finalScore = companyAssessment.finalScore;
            }
            else if (teacherAssessment) {
                finalScore = teacherAssessment.finalScore;
            }
            let predicate = 'C';
            if (finalScore >= 90)
                predicate = 'A';
            else if (finalScore >= 80)
                predicate = 'B';
            else if (finalScore >= 70)
                predicate = 'C';
            else if (finalScore > 0)
                predicate = 'D';
            else
                predicate = '-';
            return {
                placementId: p.id,
                nis: p.student.nis,
                studentName: p.student.user.name,
                className: p.student.className,
                major: p.student.major,
                companyName: p.company.name,
                division: p.division,
                teacherName: p.teacher?.user.name || '-',
                supervisorName: p.companySupervisor?.user.name || '-',
                periodName: p.period.name,
                attendance: { total: totalAttendance, hadir, terlambat, izin, sakit, alpa },
                journals: { total: totalJournals, approved: approvedJournals },
                scores: {
                    teacherScore: teacherAssessment?.finalScore || 0,
                    companyScore: companyAssessment?.finalScore || 0,
                    finalScore,
                    predicate,
                },
            };
        });
        res.json({ success: true, data: recap });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal memuat rekapitulasi data.', error: error.message });
    }
};
export const generateStudentPdfReport = async (req, res) => {
    try {
        const { placementId } = req.params;
        const placement = await prisma.placement.findUnique({
            where: { id: Number(placementId) },
            include: {
                student: { include: { user: true } },
                company: true,
                teacher: { include: { user: true } },
                companySupervisor: { include: { user: true } },
                period: true,
                attendance: { orderBy: { date: 'asc' } },
                journals: { orderBy: { date: 'asc' }, include: { comments: { include: { user: true } } } },
                assessments: { include: { details: true } },
                monitorings: true,
            },
        });
        if (!placement) {
            res.status(404).json({ success: false, message: 'Data penempatan tidak ditemukan.' });
            return;
        }
        const doc = new PDFDocument({ margin: 40, size: 'A4' });
        // Set Response Headers for PDF Download
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=Laporan_PKL_${placement.student.nis}_${placement.student.user.name.replace(/\s+/g, '_')}.pdf`);
        doc.pipe(res);
        // Header / Kop Dokumen
        doc.fontSize(16).font('Helvetica-Bold').text('LEMBAR PENILAIAN & LAPORAN PRAKTIK KERJA LAPANGAN (PKL)', { align: 'center' });
        doc.fontSize(11).font('Helvetica').text('SEKOLAH MENENGAH KEJURUAN (SMK) REKAYASA PERANGKAT LUNAK', { align: 'center' });
        doc.text(`Tahun Ajaran: ${placement.period.academicYear} | Periode: ${placement.period.name}`, { align: 'center' });
        doc.moveDown(0.5);
        doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke('#333333');
        doc.moveDown(1);
        // Biodata Siswa & Perusahaan
        doc.fontSize(12).font('Helvetica-Bold').text('A. IDENTITAS PESERTA & TEMPAT PKL');
        doc.fontSize(10).font('Helvetica');
        doc.text(`Nama Siswa         : ${placement.student.user.name}`);
        doc.text(`NIS / NISN          : ${placement.student.nis} / ${placement.student.nisn}`);
        doc.text(`Kelas / Jurusan     : ${placement.student.className} / ${placement.student.major}`);
        doc.text(`Tempat PKL (DUDI)  : ${placement.company.name}`);
        doc.text(`Divisi / Posisi     : ${placement.division || 'Software Development'}`);
        doc.text(`Guru Pembimbing    : ${placement.teacher?.user.name || '-'}`);
        doc.text(`Mentor Industri    : ${placement.companySupervisor?.user.name || '-'}`);
        doc.moveDown(1);
        // Rekap Kehadiran
        const hadir = placement.attendance.filter((a) => a.status === 'HADIR').length;
        const terlambat = placement.attendance.filter((a) => a.status === 'TERLAMBAT').length;
        const izin = placement.attendance.filter((a) => a.status === 'IZIN').length;
        const sakit = placement.attendance.filter((a) => a.status === 'SAKIT').length;
        const alpa = placement.attendance.filter((a) => a.status === 'ALPA').length;
        doc.fontSize(12).font('Helvetica-Bold').text('B. REKAPITULASI PRESENSI & JURNAL');
        doc.fontSize(10).font('Helvetica');
        doc.text(`Total Kehadiran    : ${hadir} Hari | Terlambat: ${terlambat} Hari`);
        doc.text(`Izin / Sakit       : ${izin} Hari Izin | ${sakit} Hari Sakit | Alpa: ${alpa} Hari`);
        doc.text(`Total Jurnal Harian: ${placement.journals.length} Kegiatan Tercatat`);
        doc.moveDown(1);
        // Rincian Nilai
        doc.fontSize(12).font('Helvetica-Bold').text('C. HASIL EVALUASI & PENILAIAN');
        const teacherAssessment = placement.assessments.find((a) => a.evaluatorType === EvaluatorType.TEACHER);
        const companyAssessment = placement.assessments.find((a) => a.evaluatorType === EvaluatorType.COMPANY);
        doc.fontSize(10).font('Helvetica-Bold').text(`1. Nilai Pembimbing Sekolah (Bobot 40%): ${teacherAssessment?.finalScore || 0} (${teacherAssessment?.predicate || '-'})`);
        if (teacherAssessment?.details) {
            doc.font('Helvetica');
            for (const d of teacherAssessment.details) {
                doc.text(`   - ${d.aspectName}: ${d.score} (Bobot: ${d.weight * 100}%)`);
            }
        }
        doc.moveDown(0.5);
        doc.font('Helvetica-Bold').text(`2. Nilai Pembimbing Industri (Bobot 60%): ${companyAssessment?.finalScore || 0} (${companyAssessment?.predicate || '-'})`);
        if (companyAssessment?.details) {
            doc.font('Helvetica');
            for (const d of companyAssessment.details) {
                doc.text(`   - ${d.aspectName}: ${d.score} (Bobot: ${d.weight * 100}%)`);
            }
        }
        doc.moveDown(0.5);
        let finalScore = 0;
        if (teacherAssessment && companyAssessment) {
            finalScore = Number((teacherAssessment.finalScore * 0.4 + companyAssessment.finalScore * 0.6).toFixed(2));
        }
        else if (companyAssessment) {
            finalScore = companyAssessment.finalScore;
        }
        else if (teacherAssessment) {
            finalScore = teacherAssessment.finalScore;
        }
        let predicate = 'C';
        if (finalScore >= 90)
            predicate = 'A (Sangat Baik)';
        else if (finalScore >= 80)
            predicate = 'B (Baik)';
        else if (finalScore >= 70)
            predicate = 'C (Cukup)';
        else if (finalScore > 0)
            predicate = 'D (Kurang)';
        doc.fontSize(11).font('Helvetica-Bold').text(`NILAI AKHIR GABUNGAN: ${finalScore} | PREDIKAT: ${predicate}`, { underline: true });
        doc.moveDown(1.5);
        // Tanda Tangan
        doc.fontSize(10).font('Helvetica');
        const startY = doc.y;
        doc.text('Mengetahui,\nGuru Pembimbing Sekolah\n\n\n\n_______________________\n' + (placement.teacher?.user.name || 'Guru Pembimbing'), 40, startY, { align: 'left', width: 220 });
        doc.text('Divalidasi Oleh,\nPembimbing DUDI / Industri\n\n\n\n_______________________\n' + (placement.companySupervisor?.user.name || 'Mentor Industri'), 330, startY, { align: 'right', width: 220 });
        doc.end();
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal men-generate PDF laporan.', error: error.message });
    }
};
