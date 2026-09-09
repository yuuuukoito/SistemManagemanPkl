import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🧹 Membersihkan seluruh data dan akun default...');

  // 1. Clean existing records safely
  await prisma.notification.deleteMany();
  await prisma.report.deleteMany();
  await prisma.assessmentDetail.deleteMany();
  await prisma.assessment.deleteMany();
  await prisma.monitoring.deleteMany();
  await prisma.journalComment.deleteMany();
  await prisma.journalAttachment.deleteMany();
  await prisma.dailyJournal.deleteMany();
  await prisma.attendance.deleteMany();
  await prisma.placement.deleteMany();
  await prisma.internshipPeriod.deleteMany();
  await prisma.companySupervisor.deleteMany();
  await prisma.company.deleteMany();
  await prisma.teacher.deleteMany();
  await prisma.student.deleteMany();
  await prisma.user.deleteMany();

  console.log('✨ Seluruh data transaksi, siswa, guru, perusahaan, & akun default berhasil dihapus.');

  // 2. Create Super Admin account ONLY
  const passwordAdmin = await bcrypt.hash('admin123', 10);
  const superAdmin = await prisma.user.create({
    data: {
      name: 'Super Administrator',
      email: 'superadmin@smk.sch.id',
      username: 'superadmin',
      password: passwordAdmin,
      role: Role.SUPER_ADMIN,
      phone: '081234567890',
    },
  });

  console.log('✅ HANYA AKUN SUPER ADMIN YANG DIBUAT:');
  console.log(`👤 Name     : ${superAdmin.name}`);
  console.log(`📧 Email    : ${superAdmin.email}`);
  console.log(`🔑 Username : ${superAdmin.username}`);
  console.log(`🔒 Password : admin123`);
}

main()
  .catch((e) => {
    console.error('❌ Error Seeding Super Admin:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
