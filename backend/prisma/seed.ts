import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting Database Seeding (Super Admin Only)...');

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

  console.log('🧹 Cleaned existing data & default accounts.');

  // 2. Super Admin ONLY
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

  console.log('✅ Master Database Seeding selesai (Hanya Super Admin)!');
  console.log('\n--- 🔑 AKUN LOGIN RESMI TERSISA ---');
  console.log(`Email    : ${superAdmin.email}`);
  console.log(`Username : ${superAdmin.username}`);
  console.log(`Password : admin123`);
}

main()
  .catch((e) => {
    console.error('❌ Seeding Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
