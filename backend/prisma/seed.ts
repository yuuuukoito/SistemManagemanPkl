import { PrismaClient, Role, PlacementStatus, AttendanceStatus, JournalStatus, MonitoringStatus, EvaluatorType, PeriodStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting Database Seeding...');

  // Hashing default passwords
  const passwordAdmin = await bcrypt.hash('admin123', 10);
  const passwordGuru = await bcrypt.hash('guru123', 10);
  const passwordSiswa = await bcrypt.hash('siswa123', 10);
  const passwordDudi = await bcrypt.hash('dudi123', 10);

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

  console.log('🧹 Cleaned existing data.');

  // 2. Users & Roles
  // Super Admin
  const superAdminUser = await prisma.user.create({
    data: {
      name: 'Super Administrator',
      email: 'superadmin@smk.sch.id',
      username: 'superadmin',
      password: passwordAdmin,
      role: Role.SUPER_ADMIN,
      phone: '081234567890',
    },
  });

  // Admin PKL
  const adminPklUser = await prisma.user.create({
    data: {
      name: 'Drs. H. Mulyono (Koordinator PKL)',
      email: 'admin.pkl@smk.sch.id',
      username: 'adminpkl',
      password: passwordAdmin,
      role: Role.ADMIN_PKL,
      phone: '081298765432',
    },
  });

  // Teachers (Guru Pembimbing Sekolah)
  const teacherUser1 = await prisma.user.create({
    data: {
      name: 'Budi Santoso, M.Kom',
      email: 'budi.santoso@smk.sch.id',
      username: 'gurubudi',
      password: passwordGuru,
      role: Role.TEACHER,
      phone: '081311223344',
    },
  });
  const teacher1 = await prisma.teacher.create({
    data: {
      userId: teacherUser1.id,
      nip: '198501152010011002',
      position: 'Ketua Kompetensi Keahlian RPL',
      contact: '081311223344',
    },
  });

  const teacherUser2 = await prisma.user.create({
    data: {
      name: 'Siti Aminah, S.T.',
      email: 'siti.aminah@smk.sch.id',
      username: 'gurusiti',
      password: passwordGuru,
      role: Role.TEACHER,
      phone: '081355667788',
    },
  });
  const teacher2 = await prisma.teacher.create({
    data: {
      userId: teacherUser2.id,
      nip: '198803202012022003',
      position: 'Guru Produktif RPL',
      contact: '081355667788',
    },
  });

  // Companies (DUDI / Industri)
  const company1 = await prisma.company.create({
    data: {
      name: 'PT Telkom Indonesia (Divisi Digital & IT)',
      address: 'Jl. Japati No. 1, Bandung, Jawa Barat',
      sector: 'Telekomunikasi & Software Solutions',
      picName: 'Rian Pratama, S.T.',
      contact: '022-4567890',
      email: 'career@telkom.co.id',
      quota: 8,
      statusCooperation: 'AKTIF',
    },
  });

  const company2 = await prisma.company.create({
    data: {
      name: 'PT Astra International Tbk (Software Lab)',
      address: 'Jl. Gaya Motor Raya No. 8, Jakarta Utara',
      sector: 'Automotive & Digital Systems',
      picName: 'Dewi Lestari',
      contact: '021-6530000',
      email: 'recruitment@astra.co.id',
      quota: 5,
      statusCooperation: 'AKTIF',
    },
  });

  const company3 = await prisma.company.create({
    data: {
      name: 'PT Inovasi Solusi Digital (Tech Startup)',
      address: 'Jl. Sudirman No. 45, Jakarta Selatan',
      sector: 'Web & Mobile Application Development',
      picName: 'Fajar Nugraha',
      contact: '021-7890123',
      email: 'hr@inovasidigital.id',
      quota: 4,
      statusCooperation: 'AKTIF',
    },
  });

  // Company Supervisors (Pembimbing Industri)
  const compSupUser1 = await prisma.user.create({
    data: {
      name: 'Rian Pratama, S.T.',
      email: 'rian.pratama@telkom.co.id',
      username: 'mentortelkom',
      password: passwordDudi,
      role: Role.COMPANY_SUPERVISOR,
      phone: '081223344556',
    },
  });
  const compSupervisor1 = await prisma.companySupervisor.create({
    data: {
      userId: compSupUser1.id,
      companyId: company1.id,
      position: 'Senior Software Engineer & Team Lead',
      contact: '081223344556',
    },
  });

  const compSupUser2 = await prisma.user.create({
    data: {
      name: 'Dewi Lestari, S.Kom',
      email: 'dewi.lestari@astra.co.id',
      username: 'mentorastra',
      password: passwordDudi,
      role: Role.COMPANY_SUPERVISOR,
      phone: '081299887766',
    },
  });
  const compSupervisor2 = await prisma.companySupervisor.create({
    data: {
      userId: compSupUser2.id,
      companyId: company2.id,
      position: 'Frontend Engineering Lead',
      contact: '081299887766',
    },
  });

  // 3. Internship Period
  const period = await prisma.internshipPeriod.create({
    data: {
      name: 'Periode PKL Semester Gasal 2025/2026',
      academicYear: '2025/2026',
      startDate: new Date('2025-07-01T00:00:00.000Z'),
      endDate: new Date('2025-12-31T23:59:59.000Z'),
      status: PeriodStatus.AKTIF,
    },
  });

  // 4. Students
  const studentDataList = [
    {
      name: 'Ahmad Fauzi',
      email: 'ahmad.fauzi@siswa.smk.sch.id',
      username: 'siswaahmad',
      nis: '21001',
      nisn: '0061234501',
      className: 'XII RPL 1',
      major: 'Rekayasa Perangkat Lunak',
      contact: '081901234567',
      address: 'Jl. Merdeka No. 12, Bandung',
      companyId: company1.id,
      teacherId: teacher1.id,
      supervisorId: compSupervisor1.id,
      division: 'Web Application Development',
    },
    {
      name: 'Anisa Rahmawati',
      email: 'anisa.rahma@siswa.smk.sch.id',
      username: 'siswaanisa',
      nis: '21002',
      nisn: '0061234502',
      className: 'XII RPL 1',
      major: 'Rekayasa Perangkat Lunak',
      contact: '081901234568',
      address: 'Jl. Mawar No. 4, Bandung',
      companyId: company1.id,
      teacherId: teacher1.id,
      supervisorId: compSupervisor1.id,
      division: 'UI/UX & Frontend Design',
    },
    {
      name: 'Bagas Prasetyo',
      email: 'bagas.prasetyo@siswa.smk.sch.id',
      username: 'siswabagas',
      nis: '21003',
      nisn: '0061234503',
      className: 'XII RPL 2',
      major: 'Rekayasa Perangkat Lunak',
      contact: '081901234569',
      address: 'Jl. Kenanga No. 8, Jakarta',
      companyId: company2.id,
      teacherId: teacher2.id,
      supervisorId: compSupervisor2.id,
      division: 'Fullstack Web Division',
    },
    {
      name: 'Cantika Putri Dewi',
      email: 'cantika.dewi@siswa.smk.sch.id',
      username: 'siswacantika',
      nis: '21004',
      nisn: '0061234504',
      className: 'XII RPL 2',
      major: 'Rekayasa Perangkat Lunak',
      contact: '081901234570',
      address: 'Jl. Melati No. 15, Bandung',
      companyId: company3.id,
      teacherId: teacher1.id,
      supervisorId: null,
      division: 'Backend API Engineering',
    },
    {
      name: 'Dimas Setiawan',
      email: 'dimas.setiawan@siswa.smk.sch.id',
      username: 'siswadimas',
      nis: '21005',
      nisn: '0061234505',
      className: 'XII RPL 1',
      major: 'Rekayasa Perangkat Lunak',
      contact: '081901234571',
      address: 'Jl. Garuda No. 22, Bandung',
      companyId: company3.id,
      teacherId: teacher2.id,
      supervisorId: null,
      division: 'Mobile Application Support',
    },
    {
      name: 'Eko Saputra',
      email: 'eko.saputra@siswa.smk.sch.id',
      username: 'siswaeko',
      nis: '21006',
      nisn: '0061234506',
      className: 'XII RPL 2',
      major: 'Rekayasa Perangkat Lunak',
      contact: '081901234572',
      address: 'Jl. Anggrek No. 3, Bandung',
      companyId: company2.id,
      teacherId: teacher2.id,
      supervisorId: compSupervisor2.id,
      division: 'Quality Assurance & Testing',
    },
  ];

  const studentEntities: any[] = [];
  const placementEntities: any[] = [];

  for (const s of studentDataList) {
    const user = await prisma.user.create({
      data: {
        name: s.name,
        email: s.email,
        username: s.username,
        password: passwordSiswa,
        role: Role.STUDENT,
        phone: s.contact,
      },
    });

    const student = await prisma.student.create({
      data: {
        userId: user.id,
        nis: s.nis,
        nisn: s.nisn,
        className: s.className,
        major: s.major,
        contact: s.contact,
        address: s.address,
        status: 'PKL',
      },
    });
    studentEntities.push({ student, user, s });

    const placement = await prisma.placement.create({
      data: {
        studentId: student.id,
        companyId: s.companyId,
        periodId: period.id,
        teacherId: s.teacherId,
        companySupervisorId: s.supervisorId,
        division: s.division,
        status: PlacementStatus.BERJALAN,
        startDate: new Date('2025-07-01'),
        endDate: new Date('2025-12-31'),
        notes: `Penempatan siswa di ${s.division}`,
      },
    });
    placementEntities.push(placement);
  }

  console.log(`👨‍🎓 Berhasil membuat ${studentEntities.length} master data siswa & penempatan awal.`);
  console.log('✨ Data transaksi (Absensi, Jurnal, Monitoring, Penilaian, Notifikasi) dibiarkan BERSIH (0 data).');
  console.log('✅ Master Database Seeding selesai!');
  console.log('\n--- 🔑 DAFTAR AKUN LOGIN RESMI SIAP DIGUNAKAN ---');
  console.log('1. Super Admin       : superadmin@smk.sch.id       | password: admin123');
  console.log('2. Admin PKL         : admin.pkl@smk.sch.id         | password: admin123');
  console.log('3. Guru Pembimbing 1 : budi.santoso@smk.sch.id     | password: guru123');
  console.log('4. Guru Pembimbing 2 : siti.aminah@smk.sch.id      | password: guru123');
  console.log('5. Pembimbing DUDI 1 : rian.pratama@telkom.co.id   | password: dudi123');
  console.log('6. Pembimbing DUDI 2 : dewi.lestari@astra.co.id    | password: dudi123');
  console.log('7. Siswa PKL (Ahmad) : ahmad.fauzi@siswa.smk.sch.id | password: siswa123');
  console.log('8. Siswa PKL (Anisa) : anisa.rahma@siswa.smk.sch.id  | password: siswa123');
}

main()
  .catch((e) => {
    console.error('❌ Seeding Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
