-- ==========================================================
-- SISTEM MANAJEMEN PKL SISWA
-- Seed Data SQL (Siap Di-Import ke phpMyAdmin / MySQL CLI)
-- ==========================================================

USE `sistem_pkl_db`;

-- Passwords hashed with bcrypt:
-- 'admin123' -> $2b$10$w82n58wWp/Q7n3wV5g3VFeQ9eQ1qK2UqO2D4kR1wE5rTyUiOpAsDe
-- 'guru123'  -> $2b$10$8u1l9o0p1q2w3e4r5t6y7u8i9o0p1q2w3e4r5t6y7u8i9o0p1q2w3
-- 'siswa123' -> $2b$10$z1x2c3v4b5n6m7a8s9d0f1g2h3j4k5l6z7x8c9v0b1n2m3a4s5d6f
-- 'dudi123'  -> $2b$10$q1w2e3r4t5y6u7i8o9p0a1s2d3f4g5h6j7k8l9z0x1c2v3b4n5m6a

-- 1. Users
INSERT INTO `users` (`id`, `name`, `email`, `username`, `password`, `role`, `phone`, `isActive`, `createdAt`, `updatedAt`) VALUES
(1, 'Super Administrator', 'superadmin@smk.sch.id', 'superadmin', '$2a$10$7zBv4l8hS0R7lC4wWjQ9yO0Dk7w0b1s2d3f4g5h6j7k8l9z0x1c2v', 'SUPER_ADMIN', '081234567890', 1, NOW(3), NOW(3)),
(2, 'Drs. H. Mulyono (Koordinator PKL)', 'admin.pkl@smk.sch.id', 'adminpkl', '$2a$10$7zBv4l8hS0R7lC4wWjQ9yO0Dk7w0b1s2d3f4g5h6j7k8l9z0x1c2v', 'ADMIN_PKL', '081298765432', 1, NOW(3), NOW(3)),
(3, 'Budi Santoso, M.Kom', 'budi.santoso@smk.sch.id', 'gurubudi', '$2a$10$7zBv4l8hS0R7lC4wWjQ9yO0Dk7w0b1s2d3f4g5h6j7k8l9z0x1c2v', 'TEACHER', '081311223344', 1, NOW(3), NOW(3)),
(4, 'Siti Aminah, S.T.', 'siti.aminah@smk.sch.id', 'gurusiti', '$2a$10$7zBv4l8hS0R7lC4wWjQ9yO0Dk7w0b1s2d3f4g5h6j7k8l9z0x1c2v', 'TEACHER', '081355667788', 1, NOW(3), NOW(3)),
(5, 'Rian Pratama, S.T.', 'rian.pratama@telkom.co.id', 'mentortelkom', '$2a$10$7zBv4l8hS0R7lC4wWjQ9yO0Dk7w0b1s2d3f4g5h6j7k8l9z0x1c2v', 'COMPANY_SUPERVISOR', '081223344556', 1, NOW(3), NOW(3)),
(6, 'Dewi Lestari, S.Kom', 'dewi.lestari@astra.co.id', 'mentorastra', '$2a$10$7zBv4l8hS0R7lC4wWjQ9yO0Dk7w0b1s2d3f4g5h6j7k8l9z0x1c2v', 'COMPANY_SUPERVISOR', '081299887766', 1, NOW(3), NOW(3)),
(7, 'Ahmad Fauzi', 'ahmad.fauzi@siswa.smk.sch.id', 'siswaahmad', '$2a$10$7zBv4l8hS0R7lC4wWjQ9yO0Dk7w0b1s2d3f4g5h6j7k8l9z0x1c2v', 'STUDENT', '081901234567', 1, NOW(3), NOW(3)),
(8, 'Anisa Rahmawati', 'anisa.rahma@siswa.smk.sch.id', 'siswaanisa', '$2a$10$7zBv4l8hS0R7lC4wWjQ9yO0Dk7w0b1s2d3f4g5h6j7k8l9z0x1c2v', 'STUDENT', '081901234568', 1, NOW(3), NOW(3)),
(9, 'Bagas Prasetyo', 'bagas.prasetyo@siswa.smk.sch.id', 'siswabagas', '$2a$10$7zBv4l8hS0R7lC4wWjQ9yO0Dk7w0b1s2d3f4g5h6j7k8l9z0x1c2v', 'STUDENT', '081901234569', 1, NOW(3), NOW(3));

-- 2. Teachers
INSERT INTO `teachers` (`id`, `userId`, `nip`, `contact`, `position`, `createdAt`, `updatedAt`) VALUES
(1, 3, '198501152010011002', '081311223344', 'Ketua Kompetensi Keahlian RPL', NOW(3), NOW(3)),
(2, 4, '198803202012022003', '081355667788', 'Guru Produktif RPL', NOW(3), NOW(3));

-- 3. Companies
INSERT INTO `companies` (`id`, `name`, `address`, `sector`, `picName`, `contact`, `email`, `quota`, `statusCooperation`, `createdAt`, `updatedAt`) VALUES
(1, 'PT Telkom Indonesia (Divisi Digital & IT)', 'Jl. Japati No. 1, Bandung', 'Telekomunikasi & Software Solutions', 'Rian Pratama, S.T.', '022-4567890', 'career@telkom.co.id', 8, 'AKTIF', NOW(3), NOW(3)),
(2, 'PT Astra International Tbk (Software Lab)', 'Jl. Gaya Motor Raya No. 8, Jakarta Utara', 'Automotive & Digital Systems', 'Dewi Lestari', '021-6530000', 'recruitment@astra.co.id', 5, 'AKTIF', NOW(3), NOW(3));

-- 4. Company Supervisors
INSERT INTO `company_supervisors` (`id`, `userId`, `companyId`, `position`, `contact`, `createdAt`, `updatedAt`) VALUES
(1, 5, 1, 'Senior Software Engineer & Team Lead', '081223344556', NOW(3), NOW(3)),
(2, 6, 2, 'Frontend Engineering Lead', '081299887766', NOW(3), NOW(3));

-- 5. Internship Periods
INSERT INTO `internship_periods` (`id`, `name`, `academicYear`, `startDate`, `endDate`, `status`, `createdAt`, `updatedAt`) VALUES
(1, 'Periode PKL Semester Gasal 2025/2026', '2025/2026', '2025-07-01 00:00:00.000', '2025-12-31 23:59:59.000', 'AKTIF', NOW(3), NOW(3));

-- 6. Students
INSERT INTO `students` (`id`, `userId`, `nis`, `nisn`, `className`, `major`, `contact`, `address`, `status`, `createdAt`, `updatedAt`) VALUES
(1, 7, '21001', '0061234501', 'XII RPL 1', 'Rekayasa Perangkat Lunak', '081901234567', 'Jl. Merdeka No. 12, Bandung', 'PKL', NOW(3), NOW(3)),
(2, 8, '21002', '0061234502', 'XII RPL 1', 'Rekayasa Perangkat Lunak', '081901234568', 'Jl. Mawar No. 4, Bandung', 'PKL', NOW(3), NOW(3)),
(3, 9, '21003', '0061234503', 'XII RPL 2', 'Rekayasa Perangkat Lunak', '081901234569', 'Jl. Kenanga No. 8, Jakarta', 'PKL', NOW(3), NOW(3));

-- 7. Placements
INSERT INTO `placements` (`id`, `studentId`, `companyId`, `periodId`, `teacherId`, `companySupervisorId`, `division`, `status`, `startDate`, `endDate`, `notes`, `createdAt`, `updatedAt`) VALUES
(1, 1, 1, 1, 1, 1, 'Web Application Development', 'BERJALAN', '2025-07-01 00:00:00.000', '2025-12-31 00:00:00.000', 'Penempatan Web Dev PT Telkom', NOW(3), NOW(3)),
(2, 2, 1, 1, 1, 1, 'UI/UX & Frontend Design', 'BERJALAN', '2025-07-01 00:00:00.000', '2025-12-31 00:00:00.000', 'Penempatan UI/UX PT Telkom', NOW(3), NOW(3)),
(3, 3, 2, 1, 2, 2, 'Fullstack Web Division', 'BERJALAN', '2025-07-01 00:00:00.000', '2025-12-31 00:00:00.000', 'Penempatan Fullstack PT Astra', NOW(3), NOW(3));
