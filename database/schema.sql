-- ==========================================================
-- SISTEM MANAJEMEN PKL SISWA (Versi 1.0 • 2026)
-- Database Schema SQL (MySQL 8.0+ / MariaDB)
-- ==========================================================

CREATE DATABASE IF NOT EXISTS `sistem_pkl_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `sistem_pkl_db`;

-- 1. Tabel Users
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL UNIQUE,
  `username` VARCHAR(191) NOT NULL UNIQUE,
  `password` VARCHAR(191) NOT NULL,
  `role` ENUM('SUPER_ADMIN', 'ADMIN_PKL', 'STUDENT', 'TEACHER', 'COMPANY_SUPERVISOR') NOT NULL DEFAULT 'STUDENT',
  `avatar` VARCHAR(191) NULL,
  `phone` VARCHAR(191) NULL,
  `isActive` BOOLEAN NOT NULL DEFAULT TRUE,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Tabel Students
CREATE TABLE IF NOT EXISTS `students` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `userId` INT NOT NULL UNIQUE,
  `nis` VARCHAR(191) NOT NULL UNIQUE,
  `nisn` VARCHAR(191) NOT NULL UNIQUE,
  `className` VARCHAR(191) NOT NULL,
  `major` VARCHAR(191) NOT NULL,
  `contact` VARCHAR(191) NULL,
  `address` TEXT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'AKTIF',
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_students_user` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Tabel Teachers
CREATE TABLE IF NOT EXISTS `teachers` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `userId` INT NOT NULL UNIQUE,
  `nip` VARCHAR(191) NOT NULL UNIQUE,
  `contact` VARCHAR(191) NULL,
  `position` VARCHAR(191) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_teachers_user` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Tabel Companies
CREATE TABLE IF NOT EXISTS `companies` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(191) NOT NULL,
  `address` TEXT NOT NULL,
  `sector` VARCHAR(191) NOT NULL,
  `picName` VARCHAR(191) NOT NULL,
  `contact` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `quota` INT NOT NULL DEFAULT 5,
  `statusCooperation` VARCHAR(191) NOT NULL DEFAULT 'AKTIF',
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Tabel Company Supervisors
CREATE TABLE IF NOT EXISTS `company_supervisors` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `userId` INT NOT NULL UNIQUE,
  `companyId` INT NOT NULL,
  `position` VARCHAR(191) NULL,
  `contact` VARCHAR(191) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_cs_user` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_cs_company` FOREIGN KEY (`companyId`) REFERENCES `companies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Tabel Internship Periods
CREATE TABLE IF NOT EXISTS `internship_periods` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(191) NOT NULL,
  `academicYear` VARCHAR(191) NOT NULL,
  `startDate` DATETIME(3) NOT NULL,
  `endDate` DATETIME(3) NOT NULL,
  `status` ENUM('PERSIAPAN', 'AKTIF', 'SELESAI') NOT NULL DEFAULT 'PERSIAPAN',
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Tabel Placements
CREATE TABLE IF NOT EXISTS `placements` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `studentId` INT NOT NULL,
  `companyId` INT NOT NULL,
  `periodId` INT NOT NULL,
  `teacherId` INT NULL,
  `companySupervisorId` INT NULL,
  `division` VARCHAR(191) NULL,
  `status` ENUM('PENGAJUAN', 'DISETUJUI', 'BERJALAN', 'SELESAI', 'DIBATALKAN') NOT NULL DEFAULT 'BERJALAN',
  `startDate` DATETIME(3) NULL,
  `endDate` DATETIME(3) NULL,
  `notes` TEXT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_placements_student` FOREIGN KEY (`studentId`) REFERENCES `students` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_placements_company` FOREIGN KEY (`companyId`) REFERENCES `companies` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_placements_period` FOREIGN KEY (`periodId`) REFERENCES `internship_periods` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_placements_teacher` FOREIGN KEY (`teacherId`) REFERENCES `teachers` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_placements_compsup` FOREIGN KEY (`companySupervisorId`) REFERENCES `company_supervisors` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Tabel Attendance
CREATE TABLE IF NOT EXISTS `attendance` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `placementId` INT NOT NULL,
  `studentId` INT NOT NULL,
  `date` DATE NOT NULL,
  `checkInTime` DATETIME(3) NULL,
  `checkOutTime` DATETIME(3) NULL,
  `status` ENUM('HADIR', 'TERLAMBAT', 'IZIN', 'SAKIT', 'ALPA') NOT NULL DEFAULT 'HADIR',
  `notes` TEXT NULL,
  `attachment` VARCHAR(191) NULL,
  `latitude` DOUBLE NULL,
  `longitude` DOUBLE NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_attendance_student_date` (`studentId`, `date`),
  CONSTRAINT `fk_attendance_placement` FOREIGN KEY (`placementId`) REFERENCES `placements` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_attendance_student` FOREIGN KEY (`studentId`) REFERENCES `students` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Tabel Daily Journals
CREATE TABLE IF NOT EXISTS `daily_journals` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `placementId` INT NOT NULL,
  `studentId` INT NOT NULL,
  `date` DATE NOT NULL,
  `startTime` VARCHAR(191) NULL,
  `endTime` VARCHAR(191) NULL,
  `activityTitle` VARCHAR(191) NOT NULL,
  `activityDesc` TEXT NOT NULL,
  `results` TEXT NULL,
  `obstacles` TEXT NULL,
  `status` ENUM('DRAFT', 'MENUNGGU_REVIEW', 'DISETUJUI', 'PERLU_REVISI') NOT NULL DEFAULT 'MENUNGGU_REVIEW',
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_journals_placement` FOREIGN KEY (`placementId`) REFERENCES `placements` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_journals_student` FOREIGN KEY (`studentId`) REFERENCES `students` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Tabel Journal Attachments
CREATE TABLE IF NOT EXISTS `journal_attachments` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `journalId` INT NOT NULL,
  `filePath` VARCHAR(191) NOT NULL,
  `fileType` VARCHAR(191) NULL,
  `fileName` VARCHAR(191) NULL,
  `caption` VARCHAR(191) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_attachments_journal` FOREIGN KEY (`journalId`) REFERENCES `daily_journals` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Tabel Journal Comments
CREATE TABLE IF NOT EXISTS `journal_comments` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `journalId` INT NOT NULL,
  `userId` INT NOT NULL,
  `comment` TEXT NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_comments_journal` FOREIGN KEY (`journalId`) REFERENCES `daily_journals` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_comments_user` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Tabel Monitoring
CREATE TABLE IF NOT EXISTS `monitoring` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `placementId` INT NOT NULL,
  `teacherId` INT NOT NULL,
  `date` DATE NOT NULL,
  `statusFlag` ENUM('NORMAL', 'PERLU_REVIEW', 'BERMASALAH') NOT NULL DEFAULT 'NORMAL',
  `notes` TEXT NOT NULL,
  `followUp` TEXT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_monitoring_placement` FOREIGN KEY (`placementId`) REFERENCES `placements` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_monitoring_teacher` FOREIGN KEY (`teacherId`) REFERENCES `teachers` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. Tabel Assessments
CREATE TABLE IF NOT EXISTS `assessments` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `placementId` INT NOT NULL,
  `evaluatorType` ENUM('TEACHER', 'COMPANY') NOT NULL,
  `evaluatorUserId` INT NOT NULL,
  `finalScore` DOUBLE NOT NULL DEFAULT 0,
  `predicate` VARCHAR(191) NULL,
  `feedback` TEXT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'SUBMITTED',
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_assessment_placement_evaluator` (`placementId`, `evaluatorType`),
  CONSTRAINT `fk_assessments_placement` FOREIGN KEY (`placementId`) REFERENCES `placements` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. Tabel Assessment Details
CREATE TABLE IF NOT EXISTS `assessment_details` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `assessmentId` INT NOT NULL,
  `aspectName` VARCHAR(191) NOT NULL,
  `score` DOUBLE NOT NULL,
  `weight` DOUBLE NOT NULL DEFAULT 1.0,
  `notes` VARCHAR(191) NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_details_assessment` FOREIGN KEY (`assessmentId`) REFERENCES `assessments` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 15. Tabel Reports
CREATE TABLE IF NOT EXISTS `reports` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `placementId` INT NOT NULL,
  `reportType` VARCHAR(191) NOT NULL,
  `generatedDate` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `fileUrl` VARCHAR(191) NULL,
  `notes` TEXT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_reports_placement` FOREIGN KEY (`placementId`) REFERENCES `placements` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 16. Tabel Notifications
CREATE TABLE IF NOT EXISTS `notifications` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `userId` INT NOT NULL,
  `title` VARCHAR(191) NOT NULL,
  `message` TEXT NOT NULL,
  `isRead` BOOLEAN NOT NULL DEFAULT FALSE,
  `type` VARCHAR(191) NOT NULL DEFAULT 'INFO',
  `link` VARCHAR(191) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_notifications_user` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
