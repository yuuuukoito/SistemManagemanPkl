# SISTEM MANAJEMEN PKL SISWA (SMK RPL • 2026)
### Platform Digital untuk Pengelolaan, Monitoring, Penilaian, dan Pelaporan Praktik Kerja Lapangan Siswa

---

## 🌟 Fitur Utama Sistem

1. **Multi-Role Terpadu (5 Role)**:
   - **Super Admin & Admin PKL**: Master data siswa, guru, DUDI, periode, penempatan, dan rekapitulasi nilai.
   - **Siswa PKL**: Absensi web real-time, input jurnal harian, upload foto dokumentasi, dan ajukan izin/sakit.
   - **Guru Pembimbing**: Review jurnal, catatan monitoring kunjungan, dan penilaian sekolah (Bobot 40%).
   - **Pembimbing Industri (DUDI)**: Validasi harian dan evaluasi kompetensi kerja industri (Bobot 60%).
2. **Kalkulasi Nilai Otomatis**: Menghitung bobot gabungan (40% Sekolah + 60% Industri) secara otomatis beserta predikat kelulusan (A, B, C, D).
3. **Ekspor & Cetak Laporan PDF**: Unduh lembar penilaian resmi dan format PDF siap cetak dengan kop surat sekolah dan tanda tangan pembimbing.
4. **Quick Demo Login**: 1-Klik login instan untuk mempermudah demonstrasi dan pengujian sistem.

---

## 🛠️ Tech Stack

* **Frontend**: Next.js 15 (App Router, TypeScript, Tailwind CSS, Lucide Icons)
* **Backend**: Node.js + Express.js + TypeScript
* **ORM & Database**: Prisma ORM & MySQL (XAMPP Server `localhost:3306`)
* **Autentikasi**: JWT (JSON Web Token) dengan Role-Based Access Control (RBAC)
* **File Upload**: Multer (Local Uploads Storage)
* **Laporan PDF**: PDFKit Generator

---

## 🚀 Cara Menjalankan Proyek

### 1. Pastikan MySQL Aktif
Pastikan **MySQL** pada **XAMPP Control Panel** dalam keadaan **Running / Start** (Port `3306`).

### 2. Menjalankan Backend API
```bash
cd backend
npm install
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```
* Backend API berjalan di: `http://localhost:5000/api`

### 3. Menjalankan Frontend Next.js
```bash
cd frontend
npm install
npm run dev
```
* Frontend Web berjalan di: `http://localhost:3000`

---

## 🔑 Akun Demo Siap Pakai

| Peran (Role) | Email Login | Password |
|---|---|---|
| **Super Admin** | `superadmin@smk.sch.id` | `admin123` |
| **Admin PKL** | `admin.pkl@smk.sch.id` | `admin123` |
| **Guru Pembimbing** | `budi.santoso@smk.sch.id` | `guru123` |
| **Siswa PKL** | `ahmad.fauzi@siswa.smk.sch.id` | `siswa123` |
| **Pembimbing DUDI** | `rian.pratama@telkom.co.id` | `dudi123` |

---

## 📁 Dokumentasi Lengkap
* [Entity Relationship Diagram (ERD)](file:///docs/ERD.md)
* [Spesifikasi REST API](file:///docs/API.md)
* [Panduan Pengguna (User Guide)](file:///docs/USER-GUIDE.md)
* [Database Schema SQL](file:///database/schema.sql)
* [Database Seed SQL](file:///database/seed.sql)
