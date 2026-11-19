# 📘 BUKU PANDUAN ARSITEKTUR & PEMETAAN SISTEM
## Sistem Manajemen Praktik Kerja Lapangan (PantauPKL • 2026)

> **Catatan Pembaruan**: Dokumen ini adalah dokumen hidup (*living document*) yang mencatat arsitektur, teknologi, alur sistem, serta pemetaan lengkap antara fitur di tampilan dan file kodingannya. File ini akan selalu diperbarui setiap kali ada penambahan atau modifikasi fitur.

---

## 📑 DAFTAR ISI
1. [Teknologi Pembuat Web (Tech Stack)](#1-teknologi-pembuat-web-tech-stack)
2. [Peran Pengguna & Hak Akses (Multi-Role)](#2-peran-pengguna--hak-akses-multi-role)
3. [Alur Kerja Sistem (Business Logic & Workflow)](#3-alur-kerja-sistem-business-logic--workflow)
4. [Peta Fitur ke Kodingan (Feature to Code Map)](#4-peta-fitur-ke-kodingan-feature-to-code-map)
5. [Struktur Folder & Penjelasan Berkas](#5-struktur-folder--penjelasan-berkas)
6. [Basis Data & Relasi Tabel (Database Schema)](#6-basis-data--relasi-tabel-database-schema)
7. [Panduan Menjalankan Sistem & Perintah Penting](#7-panduan-menjalankan-sistem--perintah-penting)
8. [Log Riwayat Pembaruan (Changelog)](#8-log-riwayat-pembaruan-changelog)

---

## 1. TEKNOLOGI PEMBUAT WEB (TECH STACK)

Aplikasi web ini dibangun dengan arsitektur **Modern Fullstack Monorepo** (Frontend terpisah rapi dengan Backend):

| Bagian | Teknologi | Penjelasan Sederhana |
|---|---|---|
| **Frontend (Tampilan)** | **Next.js 15 (App Router)** | Framework React modern untuk merender halaman web dengan cepat, mendukung SSR (*Server Side Rendering*) dan Client Component. |
| **Bahasa Frontend** | **TypeScript** | JavaScript dengan tipe data ketat untuk mencegah bug dan kesalahan ketik kodingan. |
| **Desain & Gaya (Styling)** | **Tailwind CSS v4 + Vanilla CSS** | Utility-first CSS untuk tampilan modern, elegan, dan 100% responsif di HP, Tablet, dan Komputer. |
| **Ikon Antarmuka** | **Lucide React** | Kumpulan ikon grafis minimalis dan modern (seperti ikon lonceng, gedung, kalender, centang, dll). |
| **Backend (Logika Server)** | **Node.js + Express.js (TypeScript)** | Server API cepat yang menerima permintaan dari frontend, memproses logika, dan mengirim data. |
| **ORM (Penghubung Database)** | **Prisma ORM** | Alat untuk berkomunikasi dengan database menggunakan kode TypeScript tanpa perlu menulis query SQL manual yang rumit. |
| **Database (Penyimpanan Data)** | **MySQL (XAMPP Server)** | Basis data relasional tempat menyimpan akun, siswa, presensi, jurnal, foto, dan nilai. |
| **Keamanan & Autentikasi** | **JWT + Bcrypt + Helmet.js + Rate Limiter** | Sistem tiket digital aman, enkripsi password, HTTP security headers untuk proteksi browser, dan penangkal brute-force login. |
| **Penyimpanan Berkas & Optimasi Foto** | **Multer + Sharp + Canvas Client** | Penanganan upload foto bukti selfie & jurnal dengan kompresi otomatis berlapis (Canvas di HP & Sharp WebP di server) menghemat penyimpanan >90%. |
| **Pembuat Dokumen & Laporan** | **PDFKit + ExcelJS** | Pembuat dokumen cetak resmi PDF (sertifikat, lembar nilai) dan ekspor spreadsheet Microsoft Excel (.xlsx) dengan 2 lembar kerja rekap nilai & presensi. |
| **Akses Jaringan & HP** | **Cloudflare Tunnel / LAN WiFi** | Menghubungkan web lokal agar bisa diakses langsung lewat smartphone guru dan siswa. |

---

## 2. PERAN PENGGUNA & HAK AKSES (MULTI-ROLE)

Sistem ini memiliki 5 hak akses (*Role-Based Access Control* / RBAC):

1. **SUPER_ADMIN & ADMIN_PKL (Sekolah / Koordinator)**
   - Mengelola master data siswa, guru pembimbing, perusahaan mitra (DUDI), dan periode magang.
   - Mengatur penempatan siswa ke perusahaan dan menugaskan guru pembimbing sekolah serta mentor industri.
   - Memantau rekapitulasi kehadiran, kedisiplinan, dan mencetak laporan akhir.
2. **STUDENT (Siswa PKL)**
   - Melakukan presensi harian (Masuk & Pulang) serta pengajuan izin/sakit.
   - Menulis jurnal harian dan mengunggah foto dokumentasi kegiatan.
   - Memantau status persetujuan jurnal dan akumulasi nilai.
3. **TEACHER (Guru Pembimbing Sekolah)**
   - Memantau daftar siswa bimbingan yang ditempatkan di berbagai DUDI.
   - Meninjau, memberi catatan, menyetujui, atau menolak jurnal siswa.
   - Mengisi laporan kunjungan monitoring lapangan ke tempat magang.
   - Memberikan penilaian aspek sekolah (bobot 40%).
4. **COMPANY_SUPERVISOR (Mentor Lapangan DUDI / Industri)**
   - Memantau absensi dan aktivitas siswa magang di divisi/perusahaannya.
   - Meninjau dan memvalidasi jurnal pekerjaan harian siswa.
   - Memberikan penilaian aspek kompetensi teknis industri (bobot 60%).

---

## 3. ALUR KERJA SISTEM (BUSINESS LOGIC & WORKFLOW)

```mermaid
flowchart TD
    A[Admin: Setup Data Siswa & Mitra DUDI] --> B[Admin: Buat Penempatan PKL Siswa]
    B --> C[Siswa: Absensi Masuk & Pulang Harian]
    B --> D[Siswa: Tulis Jurnal Harian + Upload Foto]
    C --> E[Sistem: Rekap Kehadiran Realtime]
    D --> F[Guru / Mentor: Review & Verifikasi Jurnal]
    B --> G[Guru: Catat Kunjungan Monitoring]
    F & G --> H[Penilaian Akhir: Guru 40% + Mentor DUDI 60%]
    H --> I[Cetak Lembar Nilai & Rekapitulasi PDF]
```

### Rincian Alur Operasional:
1. **Tahap Penempatan**: Admin memasukkan data siswa dan mitra industri, lalu membuat penempatan kelompok siswa ke perusahaan dengan menentukan pembimbing sekolah & mentor DUDI.
2. **Tahap Aktivitas Harian Siswa**:
   - Setiap pagi, siswa membuka dashboard dan menekan tombol **Absen Masuk**.
   - Di sore hari setelah selesai bertugas, siswa menekan **Absen Pulang**.
   - Siswa mengisi **Jurnal Harian**: menulis deskripsi pekerjaan, hasil kerja, kendala yang dihadapi, dan mengunggah foto kegiatan.
3. **Tahap Bimbingan & Validasi**:
   - Guru dan Mentor menerima notifikasi jurnal baru.
   - Pembimbing memeriksa jurnal dan memberikan status: **DISETUJUI** (*Approved*) atau **DITOLAK** (*Rejected*) beserta catatan perbaikan.
4. **Tahap Evaluasi & Penilaian**:
   - Guru menginput nilai aspek sekolah (laporan, etika, kedisiplinan - 40%).
   - Mentor menginput nilai aspek teknis dan kinerja industri (60%).
   - Sistem secara otomatis menghitung nilai gabungan akhir dan menentukan predikat kelulusan (A, B, C, D).

---

## 4. PETA FITUR KE KODINGAN (FEATURE TO CODE MAP)

Di bagian ini dijelaskan hubungan antara **fitur di layar web**, **file tampilan frontend**, **file API backend**, dan **tabel database**:

| Nama Fitur di Web | Tampilan Frontend (Halaman / Komponen) | Controller & Rute Backend | Tabel Database Terkait |
|---|---|---|---|
| **Halaman Login & Quick Demo** | `frontend/src/app/login/page.tsx`<br>`frontend/src/app/login/LoginClient.tsx` | `backend/src/controllers/authController.ts`<br>`backend/src/routes/authRoutes.ts` | `users`, `students`, `teachers`, `company_supervisors` |
| **Navbar & Notifikasi Sistem** | `frontend/src/components/layout/Navbar.tsx`<br>`frontend/src/components/common/ToastNotification.tsx`<br>`frontend/src/lib/toastContext.tsx` | `backend/src/controllers/notificationController.ts`<br>`backend/src/routes/notificationRoutes.ts` | `notifications` |
| **Sidebar Menu Navigasi** | `frontend/src/components/layout/Sidebar.tsx`<br>`frontend/src/components/layout/DashboardLayout.tsx` | Sesuai sesi peran (*role*) dari token JWT | `users` |
| **Dashboard Siswa** | `frontend/src/app/siswa/dashboard/page.tsx` | `backend/src/controllers/dashboardController.ts` (`getStudentDashboard`) | `students`, `placements`, `attendance`, `daily_journals` |
| **Dashboard Guru** | `frontend/src/app/guru/dashboard/page.tsx` | `backend/src/controllers/dashboardController.ts` (`getTeacherDashboard`) | `teachers`, `placements`, `daily_journals`, `attendance` |
| **Dashboard Mentor Industri** | `frontend/src/app/industri/dashboard/page.tsx` | `backend/src/controllers/dashboardController.ts` (`getSupervisorDashboard`) | `company_supervisors`, `placements`, `daily_journals` |
| **Dashboard Admin PKL** | `frontend/src/app/admin/dashboard/page.tsx` | `backend/src/controllers/dashboardController.ts` (`getAdminDashboard`) | Seluruh tabel (agregasi statistik) |
| **Master Data Siswa** | `frontend/src/app/admin/siswa/page.tsx` | `backend/src/controllers/studentController.ts`<br>`backend/src/routes/studentRoutes.ts` | `students`, `users` |
| **Master Data Guru** | `frontend/src/app/admin/guru/page.tsx` | `backend/src/controllers/teacherController.ts`<br>`backend/src/routes/teacherRoutes.ts` | `teachers`, `users` |
| **Master Perusahaan (DUDI)** | `frontend/src/app/admin/perusahaan/page.tsx` | `backend/src/controllers/companyController.ts`<br>`backend/src/routes/companyRoutes.ts` | `companies`, `company_supervisors` |
| **Master Periode PKL** | `frontend/src/app/admin/periode/page.tsx` | `backend/src/controllers/placementController.ts` (`getAllPeriods`, dll)<br>`backend/src/routes/placementRoutes.ts` | `internship_periods` |
| **Penempatan PKL Siswa** | `frontend/src/app/admin/penempatan/page.tsx` | `backend/src/controllers/placementController.ts`<br>`backend/src/routes/placementRoutes.ts` | `placements`, `students`, `companies`, `teachers` |
| **Presensi / Absensi & Izin Siswa** | `frontend/src/app/siswa/absensi/page.tsx` | `backend/src/controllers/attendanceController.ts`<br>`backend/src/routes/attendanceRoutes.ts` | Aturan eksklusif status harian (*mutual exclusion*): siswa yang sudah absen hadir/pulang otomatis dikunci dari pengajuan izin/sakit di hari yang sama (mencegah data hadir tertimpa), dan siswa yang berstatus sakit/izin otomatis dikunci dari absen masuk/pulang. | `attendance`, `placements` |
| **Kamera Selfie Wajah Live & Blink Liveness** | `frontend/src/app/siswa/absensi/page.tsx` (Kamera Stream WebRTC + Deteksi Kedipan Mata) | Pengambilan foto wajib lewat stream kamera aktif (anti-unggah galeri), deteksi kedipan mata manusia (*blink liveness detection*) real-time dengan auto-capture instan, audio chime & flash effect, serta opsi tombol cadangan manual | `attendance.attachment` |
| **Peta Presensi Interaktif & Geofencing** | `frontend/src/components/AttendanceMap.tsx`<br>`frontend/src/app/siswa/absensi/page.tsx` | Peta Leaflet interaktif (OpenStreetMap) menampilkan pin DUDI, lingkaran radius geofence dinamis (hijau/merah), pin posisi GPS siswa, garis jalur pemandu keluar radius, tombol navigasi cepat (Posisi Saya / Kantor), dan validasi jarak *Haversine* | `companies` (`latitude`, `longitude`, `radiusMeter`), `system_settings` |
| **Input Jurnal Harian Siswa** | `frontend/src/app/siswa/jurnal/page.tsx` | `backend/src/controllers/journalController.ts`<br>`backend/src/routes/journalRoutes.ts`<br>`backend/src/middleware/upload.ts` | `daily_journals`, `journal_attachments` |
| **Review Jurnal (Guru)** | `frontend/src/app/guru/review-jurnal/[id]/page.tsx`<br>`frontend/src/app/guru/review-jurnal/page.tsx` | `backend/src/controllers/journalController.ts` (`reviewJournal`) | `daily_journals`, `notifications` |
| **Review Jurnal (Industri)** | `frontend/src/app/industri/jurnal/page.tsx` | `backend/src/controllers/journalController.ts` (`reviewJournal`) | `daily_journals`, `notifications` |
| **Monitoring Lapangan Guru** | `frontend/src/app/guru/monitoring/page.tsx` | `backend/src/controllers/monitoringController.ts`<br>`backend/src/routes/monitoringRoutes.ts` | `monitorings`, `placements` |
| **Penilaian Siswa (Sekolah)** | `frontend/src/app/guru/penilaian/page.tsx` | `backend/src/controllers/assessmentController.ts`<br>`backend/src/routes/assessmentRoutes.ts` | `assessments`, `assessment_details` |
| **Penilaian Siswa (Industri)** | `frontend/src/app/industri/penilaian/page.tsx` | `backend/src/controllers/assessmentController.ts`<br>`backend/src/routes/assessmentRoutes.ts` | `assessments`, `assessment_details` |
| **Rekap & Cetak Nilai PDF** | `frontend/src/app/admin/penilaian/page.tsx` | `backend/src/utils/pdfGenerator.ts`<br>`backend/src/controllers/assessmentController.ts` (`exportAssessmentPdf`) | `assessments`, `placements`, `students` |
| **Manajemen Pengguna (User)** | `frontend/src/app/admin/users/page.tsx` | `backend/src/controllers/userController.ts`<br>`backend/src/routes/userRoutes.ts` | `users` |
| **Profil & Ganti Password** | `frontend/src/app/profil/page.tsx`<br>`frontend/src/app/profil/ProfilFormClient.tsx` | `backend/src/controllers/authController.ts` (`updateProfile`, `changePassword`) | `users` |

---

## 5. STRUKTUR FOLDER & PENJELASAN BERKAS

```
SistemManagemanPkl/
├── backend/                      # Server REST API (Node.js + Express + TypeScript)
│   ├── prisma/
│   │   ├── schema.prisma         # Definisi model database MySQL & relasinya
│   │   └── seed.ts               # Data awal (akun admin, guru, siswa demo, perusahaan)
│   ├── public/uploads/           # Folder penyimpanan file foto bukti kehadiran & jurnal
│   │   ├── attendance/
│   │   └── journals/
│   └── src/
│       ├── config/               # Konfigurasi koneksi database Prisma & variabel sistem
│       ├── controllers/          # Logika pemrosesan data setiap fitur
│       ├── middleware/           # Autentikasi JWT, validasi role, dan upload multer
│       ├── routes/               # Jalur rute URL endpoint API (/api/...)
│       ├── utils/                # Helper kalkulasi nilai, generator PDF, dll
│       └── index.ts              # Titik masuk utama server backend Express
│
├── frontend/                     # Antarmuka Pengguna Web (Next.js 15)
│   ├── public/                   # Aset gambar, logo PantauPKL, ikon manifest
│   └── src/
│       ├── app/                  # Struktur rute halaman Next.js (App Router)
│       │   ├── admin/            # Halaman-halaman khusus Super Admin & Admin PKL
│       │   ├── guru/             # Halaman-halaman khusus Guru Pembimbing
│       │   ├── industri/         # Halaman-halaman khusus Mentor Industri DUDI
│       │   ├── siswa/            # Halaman-halaman khusus Siswa PKL
│       │   ├── login/            # Halaman masuk sistem
│       │   ├── profil/           # Halaman kelola akun pengguna
│       │   ├── globals.css       # Konfigurasi gaya CSS global dan token tema
│       │   └── layout.tsx        # Pembungkus layout utama halaman web
│       ├── components/           # Komponen UI yang dapat digunakan kembali
│       │   ├── AttendanceMap.tsx # Peta interaktif Leaflet untuk radius kantor DUDI & posisi GPS siswa
│       │   ├── common/           # Logo, Toast Notifikasi, Badge status
│       │   └── layout/           # Navbar atas, Sidebar navigasi, DashboardLayout
│       └── lib/                  # Helper fungsi API, context auth, context notifikasi
│
└── docs/                         # Arsip dokumentasi teknis tambahan (API, ERD, User Guide)
```

---

## 6. BASIS DATA & RELASI TABEL (DATABASE SCHEMA)

Sistem menggunakan database MySQL dengan tabel utama sebagai berikut:

* **`users`**: Tabel akun sentral untuk semua pengguna (menyimpan email, password hash, peran, dan status aktif).
* **`students`**: Data biodata siswa (NIS, NISN, kelas, jurusan, nomor kontak, relasi ke `userId`).
* **`teachers`**: Data biodata guru pembimbing sekolah (NIP, jabatan, relasi ke `userId`).
* **`companies`**: Data industri mitra DUDI (nama PT/CV, alamat, kuota siswa, koordinat GPS latitude/longitude untuk geofencing).
* **`company_supervisors`**: Data mentor industri (divisi/bidang kerja, relasi ke `userId` dan `companyId`).
* **`internship_periods`**: Data periode magang (nama gelombang/semester, tahun ajaran, tanggal mulai & selesai).
* **`placements`**: Tabel penghubung utama yang menempatkan siswa di perusahaan tertentu, didampingi guru dan mentor.
* **`attendance`**: Catatan presensi harian (status: HADIR, SAKIT, IZIN, ALPA, koordinat GPS saat absen, foto selfie).
* **`daily_journals`**: Catatan logbook harian siswa (pekerjaan, kendala, hasil, status persetujuan guru/mentor).
* **`monitorings`**: Catatan laporan kunjungan guru pembimbing ke lokasi industri.
* **`assessments` & `assessment_details`**: Nilai evaluasi akhir (komponen nilai sekolah 40% dan industri 60%).
* **`notifications`**: Notifikasi sistem real-time untuk pembaruan jurnal, absensi, dan pengumuman.

---

## 7. PANDUAN MENJALANKAN SISTEM & PERINTAH PENTING

### A. Perintah Menjalankan Server
1. **Menjalankan Sekaligus (Rekomendasi untuk Uji Coba di HP & Komputer)**:
   ```bash
   npm run dev:hp
   ```
   *Frontend akan berjalan dan memunculkan IP WiFi lokal serta terowongan Cloudflare Tunnel yang dapat langsung dibuka dari HP siswa.*
2. **Menjalankan Backend Terpisah**:
   ```bash
   cd backend
   npm run dev
   ```
   *Berjalan di: `http://localhost:5000/api`*
3. **Menjalankan Frontend Terpisah**:
   ```bash
   cd frontend
   npm run dev
   ```
   *Berjalan di: `http://localhost:3000`*

### B. Perintah Database (Prisma)
* **Sinkronisasi struktur tabel ke database MySQL**:
  ```bash
  cd backend && npx prisma db push
  ```
* **Membuka antarmuka tabel visual (Prisma Studio)**:
  ```bash
  cd backend && npx prisma studio
  ```

---

## 8. LOG RIWAYAT PEMBARUAN (CHANGELOG)

*Bagian ini akan selalu diperbarui oleh AI assistant setiap kali terjadi penambahan fitur, perubahan desain, atau perbaikan bug.*

| Tanggal & Waktu | Fitur / Komponen yang Diubah | Penjelasan Perubahan | File yang Terpengaruh |
|---|---|---|---|
| **12 Okt 2026** | **Desain Notifikasi Toast (Push Notification)** | Mengubah tampilan popup notifikasi dari yang sebelumnya terlalu besar/gelap menjadi bentuk kartu banner push notification standar HP & desktop yang bersih, elegan, dan ringan. | `frontend/src/components/common/ToastNotification.tsx`<br>`frontend/src/components/layout/Navbar.tsx`<br>`frontend/src/lib/toastContext.tsx` |
| **12 Okt 2026** | **Modal Penempatan PKL Siswa** | Mengurutkan daftar siswa di modal pembuatan penempatan PKL secara alfabetis (A - Z) dan menambahkan filter dropdown pilihan Jurusan agar admin mudah menyaring siswa. | `frontend/src/app/admin/penempatan/page.tsx` |
| **12 Okt 2026** | **Pembersihan Data Dummy / Default** | Menghilangkan branding nama sekolah hardcoded bawaan (*"SMK Muhammadiyah Pakem"*), persentase palsu 100%, dan badge default agar murni menampilkan data nyata dari database. | Seluruh file dashboard (`admin`, `guru`, `siswa`, `industri`), `Sidebar.tsx`, `LoginClient.tsx` |
| **12 Okt 2026** | **Pembuatan Dokumentasi Master** | Membuat berkas dokumentasi menyeluruh yang memetakan seluruh teknologi, alur, dan file kodingan setiap fitur sistem. | `DOKUMENTASI_SISTEM_LENGKAP.md` |
| **11 Nov 2026** | **Selfie Asli Presensi & Perbaikan Penilaian** | 1. Mengaktifkan fitur verifikasi kamera selfie langsung saat absen masuk siswa.<br>2. Menyediakan penampil foto selfie dan berkas surat dokter pada tabel absensi guru & industri.<br>3. Menghilangkan nilai default (85/88) pada form penilaian Guru & DUDI menjadi status "Belum Dinilai".<br>4. Menyempurnakan kop dokumen PDF laporan PKL agar dinamis mengikuti jurusan siswa, dan memperketat kalkulasi nilai akhir 40%:60% (hanya final jika kedua pihak sudah menilai).<br>5. Membersihkan nilai divisi default hardcoded pada modal penempatan admin. | `backend/src/routes/attendanceRoutes.ts`<br>`backend/src/controllers/attendanceController.ts`<br>`backend/src/controllers/reportController.ts`<br>`frontend/src/app/siswa/absensi/page.tsx`<br>`frontend/src/app/guru/absensi/page.tsx`<br>`frontend/src/app/industri/absensi/page.tsx`<br>`frontend/src/app/guru/penilaian/page.tsx`<br>`frontend/src/app/industri/penilaian/page.tsx`<br>`frontend/src/app/admin/penempatan/page.tsx` |
| **16 Nov 2026** | **Peningkatan Keamanan Server & API (Security Hardening)** | 1. **Pembatas Percobaan Login (Brute-Force Rate Limiting)**: Membatasi percobaan login gagal maksimal 10 kali per 15 menit per IP pada `/api/auth/login`. Jika melebihi batas, akun dilindungi sementara dengan pesan ramah.<br>2. **Pembatas Trafik Global API**: Mencegah bot/spamming DDoS kecil dengan batas 1200 request / 15 menit per IP.<br>3. **Header Keamanan Browser (Helmet.js)**: Menyematkan standar HTTP security headers (mencegah Clickjacking, MIME sniffing, XSS) dengan konfigurasi yang tetap ramah terhadap peta Leaflet dan foto unggahan siswa.<br>4. **Kunci Enkripsi JWT Kriptografis (64 Karakter Acak)**: Mengganti kunci token standar dengan random hex key 256-bit di `backend/.env` agar token autentikasi tidak dapat dipalsukan pihak luar. | `backend/package.json`<br>`backend/src/middleware/rateLimiter.ts`<br>`backend/src/routes/authRoutes.ts`<br>`backend/src/server.ts`<br>`backend/.env` |
| **16 Nov 2026** | **Fitur Ekspor Excel (.xlsx) & Kompresi Foto Otomatis Berlapis** | 1. **Ekspor Microsoft Excel Multi-Sheet**: Menyediakan endpoint `/api/reports/excel` menggunakan `exceljs` untuk mengunduh rekapitulasi nilai dan presensi ke file Excel (.xlsx) yang rapi, bergaris, dan berheader warna hijau toska (Sheet 1: Nilai Akhir & Kelulusan, Sheet 2: Presensi & Jurnal). Menambahkan tombol aksi hijau *"Ekspor Excel (.xlsx)"* di halaman admin laporan.<br>2. **Kompresi Foto Otomatis Sisi Klien (Browser HP)**: Membuat modul `imageCompressor.ts` via HTML5 Canvas yang otomatis mengecilkan foto kamera selfie dan foto jurnal siswa di HP dari 5-10 MB menjadi ~200 KB sebelum dikirim, mempercepat waktu upload menjadi sekejap mata.<br>3. **Optimasi Gambar Sisi Server**: Memastikan middleware `sharp` di backend mengonversi semua foto yang masuk ke format WebP 80% dan menyesuaikan orientasi EXIF secara otomatis. | `backend/package.json`<br>`backend/src/controllers/reportController.ts`<br>`backend/src/routes/reportRoutes.ts`<br>`frontend/src/lib/imageCompressor.ts`<br>`frontend/src/app/siswa/absensi/page.tsx`<br>`frontend/src/app/siswa/jurnal/page.tsx`<br>`frontend/src/app/admin/laporan/page.tsx` |

---
*Dokumen ini dirawat secara otomatis untuk memastikan pemahaman kode selalu akurat dan terarah.*
