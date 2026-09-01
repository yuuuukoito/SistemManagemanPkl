import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔄 Memulai pembersihan data transaksi dan operasional...');

  // 1. Hapus tabel-tabel anak (transaksional)
  await prisma.assessmentDetail.deleteMany({});
  await prisma.assessment.deleteMany({});
  await prisma.report.deleteMany({});
  await prisma.monitoring.deleteMany({});
  await prisma.journalComment.deleteMany({});
  await prisma.journalAttachment.deleteMany({});
  await prisma.dailyJournal.deleteMany({});
  await prisma.attendance.deleteMany({});
  await prisma.notification.deleteMany({});
  
  // 2. Hapus data penempatan (Placements)
  await prisma.placement.deleteMany({});

  console.log('✅ Seluruh data absensi, jurnal harian, monitoring, penilaian, laporan, notifikasi, dan penempatan siswa telah BERSIH (KOSONG).');
  console.log('🔑 Akun login (Email & Password) tetap tersimpan aman dan siap digunakan.');
}

main()
  .catch((e) => {
    console.error('❌ Terjadi kesalahan saat membersihkan data:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
