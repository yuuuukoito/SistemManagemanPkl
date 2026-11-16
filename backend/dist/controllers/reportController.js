import PDFDocument from 'pdfkit';
import ExcelJS from 'exceljs';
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
            let predicate = '-';
            let predicateText = 'BELUM DINILAI';
            if (teacherAssessment && companyAssessment) {
                finalScore = Number((teacherAssessment.finalScore * 0.4 + companyAssessment.finalScore * 0.6).toFixed(2));
                if (finalScore >= 90)
                    predicate = 'A';
                else if (finalScore >= 80)
                    predicate = 'B';
                else if (finalScore >= 70)
                    predicate = 'C';
                else if (finalScore > 0)
                    predicate = 'D';
                predicateText = predicate === 'A' ? 'SANGAT BAIK' : predicate === 'B' ? 'BAIK' : predicate === 'C' ? 'CUKUP' : 'KURANG';
            }
            else if (!teacherAssessment && !companyAssessment) {
                predicate = '-';
                predicateText = 'BELUM DINILAI';
            }
            else if (!teacherAssessment) {
                predicate = '-';
                predicateText = 'MENUNGGU NILAI SEKOLAH';
            }
            else {
                predicate = '-';
                predicateText = 'MENUNGGU NILAI INDUSTRI';
            }
            const teacherScore = teacherAssessment?.finalScore || 0;
            const companyScore = companyAssessment?.finalScore || 0;
            const schoolWeight = Number((teacherScore * 0.4).toFixed(1));
            const dudiWeight = Number((companyScore * 0.6).toFixed(1));
            const attendanceRate = totalAttendance > 0 ? `${Math.round(((hadir + terlambat) / totalAttendance) * 100)}%` : '0%';
            const attendanceDays = `${hadir + terlambat} / ${totalAttendance} Hari`;
            const journalRate = totalJournals > 0 ? `${Math.round((approvedJournals / totalJournals) * 100)}%` : '0%';
            const journalCount = `${approvedJournals} Disetujui`;
            const predicateBadge = predicate;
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
                attendanceRate,
                attendanceDays,
                journalRate,
                journalCount,
                schoolScore: teacherScore > 0 ? teacherScore.toFixed(1) : '-',
                schoolWeight: teacherScore > 0 ? `Bobot: ${schoolWeight}` : 'Bobot: 0',
                dudiScore: companyScore > 0 ? companyScore.toFixed(1) : '-',
                dudiWeight: companyScore > 0 ? `Bobot: ${dudiWeight}` : 'Bobot: 0',
                finalScore: finalScore > 0 ? finalScore.toFixed(1) : '-',
                predicate,
                predicateBadge,
                predicateText,
                hasCompanyScore: !!companyAssessment,
                hasTeacherScore: !!teacherAssessment,
                attendance: { total: totalAttendance, hadir, terlambat, izin, sakit, alpa },
                journals: { total: totalJournals, approved: approvedJournals },
                scores: {
                    teacherScore,
                    companyScore,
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
        doc.fontSize(15).font('Helvetica-Bold').text('LEMBAR PENILAIAN & LAPORAN PRAKTIK KERJA LAPANGAN (PKL)', { align: 'center' });
        const majorTitle = placement.student.major ? `KOMPETENSI KEAHLIAN: ${placement.student.major.toUpperCase()}` : 'PROGRAM PRAKTIK KERJA LAPANGAN (PKL)';
        doc.fontSize(10.5).font('Helvetica').text(majorTitle, { align: 'center' });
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
        doc.text(`Divisi / Posisi     : ${placement.division || '-'}`);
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
        let finalScoreText = '-';
        let predicate = 'Belum Lengkap';
        if (teacherAssessment && companyAssessment) {
            const finalScore = Number((teacherAssessment.finalScore * 0.4 + companyAssessment.finalScore * 0.6).toFixed(2));
            let pGrade = 'C (Cukup)';
            if (finalScore >= 90)
                pGrade = 'A (Sangat Baik)';
            else if (finalScore >= 80)
                pGrade = 'B (Baik)';
            else if (finalScore >= 70)
                pGrade = 'C (Cukup)';
            else if (finalScore > 0)
                pGrade = 'D (Kurang)';
            finalScoreText = `${finalScore}`;
            predicate = pGrade;
        }
        else if (!teacherAssessment && !companyAssessment) {
            predicate = 'Belum Ada Penilaian';
        }
        else if (!teacherAssessment) {
            predicate = 'Menunggu Nilai Pembimbing Sekolah';
        }
        else {
            predicate = 'Menunggu Nilai Pembimbing Industri';
        }
        doc.fontSize(11).font('Helvetica-Bold').text(`NILAI AKHIR GABUNGAN: ${finalScoreText} | STATUS / PREDIKAT: ${predicate}`, { underline: true });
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
/**
 * Ekspor Rekapitulasi Lengkap Laporan PKL ke Berkas Microsoft Excel (.xlsx)
 * Menyediakan 2 lembar kerja profesional:
 * 1. "Rekap Nilai PKL" (Nilai Guru 40%, Industri 60%, Nilai Akhir, Predikat, Kelulusan)
 * 2. "Rekap Presensi & Jurnal" (Hadir, Sakit, Izin, Alpa, % Kehadiran, Total Jurnal Disetujui)
 */
export const exportRecapExcel = async (req, res) => {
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
            orderBy: {
                student: {
                    user: {
                        name: 'asc',
                    },
                },
            },
        });
        const workbook = new ExcelJS.Workbook();
        workbook.creator = 'PantauPKL System';
        workbook.created = new Date();
        // ==========================================
        // LEMBAR 1: REKAPITULASI NILAI AKHIR PKL
        // ==========================================
        const sheetNilai = workbook.addWorksheet('Rekap Nilai PKL', {
            views: [{ showGridLines: true }],
        });
        // Judul & Subjudul
        sheetNilai.mergeCells('A1:N1');
        const titleCell = sheetNilai.getCell('A1');
        titleCell.value = 'REKAPITULASI LAPORAN & NILAI AKHIR PRAKTIK KERJA LAPANGAN (PKL)';
        titleCell.font = { name: 'Arial', size: 14, bold: true, color: { argb: 'FF064E3B' } };
        titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
        sheetNilai.getRow(1).height = 28;
        sheetNilai.mergeCells('A2:N2');
        const subCell = sheetNilai.getCell('A2');
        subCell.value = `Dicetak otomatis oleh Sistem Manajemen PantauPKL • Tanggal: ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`;
        subCell.font = { name: 'Arial', size: 10, italic: true, color: { argb: 'FF475569' } };
        subCell.alignment = { vertical: 'middle', horizontal: 'center' };
        sheetNilai.getRow(2).height = 20;
        sheetNilai.addRow([]); // Baris kosong pemisah
        // Header Tabel
        const headerRowNilai = sheetNilai.addRow([
            'No',
            'NIS',
            'Nama Siswa',
            'Kelas',
            'Jurusan',
            'Mitra Perusahaan (DUDI)',
            'Divisi',
            'Pembimbing Sekolah',
            'Mentor Industri',
            'Nilai Guru (40%)',
            'Nilai Industri (60%)',
            'Nilai Akhir',
            'Predikat',
            'Keterangan',
        ]);
        headerRowNilai.height = 26;
        headerRowNilai.eachCell((cell) => {
            cell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FF064E3B' },
            };
            cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
            cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
            cell.border = {
                top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
                left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
                bottom: { style: 'medium', color: { argb: 'FF042F2C' } },
                right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
            };
        });
        // Isi Baris Data
        placements.forEach((p, idx) => {
            const teacherAss = p.assessments.find((a) => a.evaluatorType === EvaluatorType.TEACHER);
            const companyAss = p.assessments.find((a) => a.evaluatorType === EvaluatorType.COMPANY);
            let finalScore = 0;
            let predicate = '-';
            let statusText = 'Belum Dinilai';
            if (teacherAss && companyAss) {
                finalScore = Number((teacherAss.finalScore * 0.4 + companyAss.finalScore * 0.6).toFixed(2));
                if (finalScore >= 90)
                    predicate = 'A';
                else if (finalScore >= 80)
                    predicate = 'B';
                else if (finalScore >= 70)
                    predicate = 'C';
                else if (finalScore > 0)
                    predicate = 'D';
                statusText = finalScore >= 70 ? 'LULUS (KOMPETEN)' : 'PERLU EVALUASI';
            }
            else if (!teacherAss && !companyAss) {
                statusText = 'Belum Ada Nilai';
            }
            else if (!teacherAss) {
                statusText = 'Menunggu Nilai Guru';
            }
            else {
                statusText = 'Menunggu Nilai Industri';
            }
            const row = sheetNilai.addRow([
                idx + 1,
                p.student.nis,
                p.student.user.name,
                p.student.className,
                p.student.major,
                p.company.name,
                p.division || '-',
                p.teacher?.user.name || '-',
                p.companySupervisor?.user.name || '-',
                teacherAss ? Number(teacherAss.finalScore.toFixed(1)) : '-',
                companyAss ? Number(companyAss.finalScore.toFixed(1)) : '-',
                finalScore > 0 ? Number(finalScore.toFixed(1)) : '-',
                predicate,
                statusText,
            ]);
            row.height = 22;
            const isEven = idx % 2 === 1;
            row.eachCell((cell, colNumber) => {
                cell.font = { name: 'Arial', size: 9 };
                if (isEven) {
                    cell.fill = {
                        type: 'pattern',
                        pattern: 'solid',
                        fgColor: { argb: 'FFF8FAFC' },
                    };
                }
                cell.border = {
                    top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                    left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                    bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                    right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                };
                if ([1, 2, 4, 10, 11, 12, 13].includes(colNumber)) {
                    cell.alignment = { vertical: 'middle', horizontal: 'center' };
                }
                else {
                    cell.alignment = { vertical: 'middle', horizontal: 'left' };
                }
                if ([12, 13].includes(colNumber)) {
                    cell.font = { name: 'Arial', size: 9, bold: true };
                }
            });
        });
        sheetNilai.columns = [
            { width: 6 },
            { width: 14 },
            { width: 26 },
            { width: 12 },
            { width: 22 },
            { width: 28 },
            { width: 18 },
            { width: 24 },
            { width: 24 },
            { width: 16 },
            { width: 16 },
            { width: 14 },
            { width: 10 },
            { width: 22 },
        ];
        // ==========================================
        // LEMBAR 2: REKAPITULASI PRESENSI & JURNAL
        // ==========================================
        const sheetPresensi = workbook.addWorksheet('Rekap Presensi & Jurnal', {
            views: [{ showGridLines: true }],
        });
        sheetPresensi.mergeCells('A1:N1');
        const titlePres = sheetPresensi.getCell('A1');
        titlePres.value = 'REKAPITULASI KEHADIRAN & LOGBOOK JURNAL SISWA PKL';
        titlePres.font = { name: 'Arial', size: 14, bold: true, color: { argb: 'FF00695C' } };
        titlePres.alignment = { vertical: 'middle', horizontal: 'center' };
        sheetPresensi.getRow(1).height = 28;
        sheetPresensi.mergeCells('A2:N2');
        const subPres = sheetPresensi.getCell('A2');
        subPres.value = `Dicetak otomatis oleh Sistem Manajemen PantauPKL • Tanggal: ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`;
        subPres.font = { name: 'Arial', size: 10, italic: true, color: { argb: 'FF475569' } };
        subPres.alignment = { vertical: 'middle', horizontal: 'center' };
        sheetPresensi.getRow(2).height = 20;
        sheetPresensi.addRow([]);
        const headerRowPresensi = sheetPresensi.addRow([
            'No',
            'NIS',
            'Nama Siswa',
            'Kelas',
            'Jurusan',
            'Mitra Perusahaan (DUDI)',
            'Hadir Tepat Waktu',
            'Terlambat',
            'Izin',
            'Sakit',
            'Alpa',
            'Total Hari Presensi',
            'Kehadiran (%)',
            'Jurnal Disetujui',
        ]);
        headerRowPresensi.height = 26;
        headerRowPresensi.eachCell((cell) => {
            cell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FF00695C' },
            };
            cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
            cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
            cell.border = {
                top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
                left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
                bottom: { style: 'medium', color: { argb: 'FF004D40' } },
                right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
            };
        });
        placements.forEach((p, idx) => {
            const totalAtt = p.attendance.length;
            const hadir = p.attendance.filter((a) => a.status === 'HADIR').length;
            const terlambat = p.attendance.filter((a) => a.status === 'TERLAMBAT').length;
            const izin = p.attendance.filter((a) => a.status === 'IZIN').length;
            const sakit = p.attendance.filter((a) => a.status === 'SAKIT').length;
            const alpa = p.attendance.filter((a) => a.status === 'ALPA').length;
            const rate = totalAtt > 0 ? `${Math.round(((hadir + terlambat) / totalAtt) * 100)}%` : '0%';
            const approvedJournals = p.journals.filter((j) => j.status === 'DISETUJUI').length;
            const row = sheetPresensi.addRow([
                idx + 1,
                p.student.nis,
                p.student.user.name,
                p.student.className,
                p.student.major,
                p.company.name,
                hadir,
                terlambat,
                izin,
                sakit,
                alpa,
                totalAtt,
                rate,
                `${approvedJournals} / ${p.journals.length} Disetujui`,
            ]);
            row.height = 22;
            const isEven = idx % 2 === 1;
            row.eachCell((cell, colNumber) => {
                cell.font = { name: 'Arial', size: 9 };
                if (isEven) {
                    cell.fill = {
                        type: 'pattern',
                        pattern: 'solid',
                        fgColor: { argb: 'FFF8FAFC' },
                    };
                }
                cell.border = {
                    top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                    left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                    bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                    right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                };
                if ([1, 2, 4, 7, 8, 9, 10, 11, 12, 13, 14].includes(colNumber)) {
                    cell.alignment = { vertical: 'middle', horizontal: 'center' };
                }
                else {
                    cell.alignment = { vertical: 'middle', horizontal: 'left' };
                }
                if (colNumber === 13) {
                    cell.font = { name: 'Arial', size: 9, bold: true };
                }
            });
        });
        sheetPresensi.columns = [
            { width: 6 },
            { width: 14 },
            { width: 26 },
            { width: 12 },
            { width: 22 },
            { width: 28 },
            { width: 16 },
            { width: 12 },
            { width: 10 },
            { width: 10 },
            { width: 10 },
            { width: 18 },
            { width: 16 },
            { width: 24 },
        ];
        const todayStr = new Date().toISOString().slice(0, 10);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="Rekap_Lengkap_PKL_${todayStr}.xlsx"`);
        await workbook.xlsx.write(res);
        res.end();
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Gagal men-generate file Excel laporan.', error: error.message });
    }
};
