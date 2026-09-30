import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🧹 Membersihkan seluruh akun selain Super Admin...');

  // 1. Hapus transaksi & relasi operasional
  await prisma.notification.deleteMany({});
  await prisma.report.deleteMany({});
  await prisma.assessmentDetail.deleteMany({});
  await prisma.assessment.deleteMany({});
  await prisma.monitoring.deleteMany({});
  await prisma.journalComment.deleteMany({});
  await prisma.journalAttachment.deleteMany({});
  await prisma.dailyJournal.deleteMany({});
  await prisma.attendance.deleteMany({});
  await prisma.placement.deleteMany({});

  // 2. Hapus profil spesifik
  const delStudents = await prisma.student.deleteMany({});
  const delTeachers = await prisma.teacher.deleteMany({});
  const delSupervisors = await prisma.companySupervisor.deleteMany({});

  // 3. Hapus semua akun user KECUALI SUPER_ADMIN
  const delUsers = await prisma.user.deleteMany({
    where: {
      role: {
        not: Role.SUPER_ADMIN,
      },
    },
  });

  console.log(`🗑️ Berhasil menghapus:`);
  console.log(`- ${delStudents.count} data siswa`);
  console.log(`- ${delTeachers.count} data guru pembimbing`);
  console.log(`- ${delSupervisors.count} data pembimbing industri (mentor DUDI)`);
  console.log(`- ${delUsers.count} akun pengguna non-superadmin`);

  // 4. Pastikan akun Super Admin ada & aktif
  let superAdmin = await prisma.user.findFirst({
    where: { role: Role.SUPER_ADMIN },
  });

  const passwordHash = await bcrypt.hash('admin123', 10);

  if (!superAdmin) {
    superAdmin = await prisma.user.create({
      data: {
        name: 'Super Administrator',
        email: 'superadmin@smk.sch.id',
        username: 'superadmin',
        password: passwordHash,
        role: Role.SUPER_ADMIN,
        phone: '081234567890',
        isActive: true,
      },
    });
    console.log('✨ Akun Super Admin baru berhasil dibuat.');
  } else {
    superAdmin = await prisma.user.update({
      where: { id: superAdmin.id },
      data: {
        password: passwordHash,
        isActive: true,
      },
    });
    console.log('✨ Akun Super Admin yang ada telah diverifikasi dan siap digunakan.');
  }

  // 5. Cek sisa user di database
  const remainingUsers = await prisma.user.findMany({
    select: { id: true, name: true, email: true, username: true, role: true },
  });

  console.log('\n📊 Akun yang tersisa di database sekarang:');
  console.table(remainingUsers);
}

main()
  .catch((e) => {
    console.error('❌ Error saat mengosongkan akun:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
