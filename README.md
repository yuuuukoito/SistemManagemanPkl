# Sistem Informasi Manajemen Praktik Kerja Lapangan (SIM PKL)

Aplikasi berbasis web untuk tata kelola kegiatan Praktik Kerja Lapangan (PKL) siswa SMK/institusi vokasi. Sistem ini mengintegrasikan seluruh alur kegiatan mulai dari penempatan siswa, pencatatan presensi harian, logbook kegiatan, monitoring berkala oleh guru pembimbing, penilaian ganda (internal sekolah dan eksternal industri), hingga pencetakan dokumen rekapitulasi dan sertifikat kelulusan.

---

## Hak Akses Pengguna

Sistem menerapkan Role-Based Access Control (RBAC) dengan 5 tingkatan peran:

1. **Super Admin**: Pengelolaan penuh konfigurasi sistem, manajemen akun pengguna, pengaturan periode akademik, serta kendali master data secara menyeluruh.
2. **Admin PKL**: Manajemen operasional penempatan siswa, data mitra Dunia Usaha / Dunia Industri (DUDI), penetapan guru pembimbing, rekapitulasi nilai, dan pencetakan laporan.
3. **Guru Pembimbing**: Pemantauan presensi dan reviu jurnal siswa bimbingan, pencatatan agenda monitoring lapangan beserta dokumentasi kunjungan, serta pengisian evaluasi internal sekolah (bobot 40%).
4. **Pembimbing Industri (DUDI)**: Validasi harian aktivitas dan kehadiran siswa di tempat kerja, serta penilaian kompetensi teknis dan soft skill industri (bobot 60%).
5. **Siswa PKL**: Pencatatan presensi masuk dan pulang, pengajuan izin/sakit berlampiran, pengisian jurnal kegiatan harian berserta foto pekerjaan, serta pemantauan rekapitulasi nilai.

---

## Fitur Utama

- **Manajemen Penempatan & Periode PKL**: Distribusi siswa ke perusahaan mitra dengan alokasi guru pembimbing dan pembimbing industri yang terstruktur per tahun ajaran.
- **Presensi Harian & Pengajuan Izin**: Pencatatan waktu hadir secara otomatis (status hadir, terlambat, izin, sakit, alpa) disertai formulir pengajuan ketidakhadiran dengan lampiran dokumen atau surat keterangan.
- **Jurnal Kegiatan Terverifikasi**: Siswa mendokumentasikan pekerjaan harian dan foto kegiatan. Guru pembimbing dan mentor industri dapat memberikan komentar bimbingan, persetujuan, atau catatan revisi.
- **Monitoring Kunjungan Industri**: Guru pembimbing dapat mendokumentasikan hasil observasi lapangan, kondisi adaptasi siswa, kendala industri, dan foto bukti kunjungan.
- **Penilaian Terpadu & Rubrik Global**:
  - Penilaian Internal Sekolah (bobot 40%) mencakup aspek kedisiplinan, etika komunikasi, dan penyusunan laporan.
  - Penilaian Eksternal DUDI (bobot 60%) mencakup aspek penguasaan SOP industri, kualitas pekerjaan, inisiatif, dan kerjasama tim.
  - Pengelolaan rubrik penilaian massal: Administrator dapat menambah atau menyesuaikan komponen penilaian secara serentak ke seluruh siswa tanpa menghilangkan skor yang telah diinput sebelumnya.
- **Cetak Laporan & Ekspor Data**:
  - Cetak lembar evaluasi penilaian resmi dan sertifikat PKL dalam format standar dokumen sekolah (A4).
  - Ekspor rekapitulasi nilai dan presensi ke dalam format spreadsheet Microsoft Excel (`.xlsx`) dan CSV.

---

## Teknologi yang Digunakan

- **Frontend**: Next.js (React 19, TypeScript, Tailwind CSS, Lucide Icons)
- **Backend**: Node.js, Express.js, TypeScript
- **Database & ORM**: MySQL, Prisma ORM
- **Autentikasi**: JSON Web Token (JWT) dengan enkripsi sandi bcrypt
- **Pengolah File**: Multer (penyimpanan unggahan lokal yang terisolasi)
- **Ekspor Dokumen**: PDFKit, ExcelJS

---

## Struktur Direktori

```text
├── backend/
│   ├── prisma/             # Skema Prisma & berkas seeder
│   ├── src/
│   │   ├── controllers/    # Handler logika endpoint API
│   │   ├── middleware/     # Middleware autentikasi & otorisasi RBAC
│   │   ├── routes/         # Definisi rute REST API
│   │   └── index.ts        # Entry point server Express
│   └── uploads/            # Direktori penyimpanan berkas unggahan
├── frontend/
│   ├── public/             # Aset statis aplikasi
│   └── src/
│       ├── app/            # Halaman dan rute Next.js App Router
│       ├── components/     # Komponen UI antarmuka pengguna
│       └── lib/            # Utilitas pembantu & konfigurasi API client
├── docs/                   # Dokumentasi teknis sistem (ERD, API, panduan)
└── README.md
```

---

## Prasyarat Lingkungan

Sebelum menjalankan proyek, pastikan perangkat telah terpasang:

- **Node.js** (versi 18.x atau lebih baru)
- **npm** (versi 9.x atau lebih baru)
- **MySQL Database Server** (dapat menggunakan MySQL bawaan XAMPP atau instalasi mandiri)

---

## Panduan Instalasi & Menjalankan Aplikasi

### 1. Kloning Repositori

```bash
git clone https://github.com/yuuuukoito/SistemManagemanPkl.git
cd SistemManagemanPkl
```

### 2. Konfigurasi dan Menjalankan Backend

1. Masuk ke direktori backend:
   ```bash
   cd backend
   ```

2. Pasang dependensi:
   ```bash
   npm install
   ```

3. Salin berkas lingkungan dari contoh yang disediakan:
   ```bash
   cp .env.example .env
   ```
   Sesuaikan parameter `DATABASE_URL` dengan konfigurasi server MySQL lokal Anda (contoh: `mysql://root:@localhost:3306/sistem_pkl_db`).

4. Sinkronkan skema database:
   ```bash
   npx prisma db push
   ```

5. Jalankan inisialisasi data awal (seeding):
   ```bash
   npx tsx prisma/seed.ts
   ```

6. Jalankan server pengembangan backend:
   ```bash
   npm run dev
   ```
   Layanan API backend akan aktif di `http://localhost:5000/api`.

---

### 3. Konfigurasi dan Menjalankan Frontend

1. Buka terminal baru dan masuk ke direktori frontend:
   ```bash
   cd frontend
   ```

2. Pasang dependensi:
   ```bash
   npm install
   ```

3. Salin berkas lingkungan dari contoh yang disediakan:
   ```bash
   cp .env.example .env.local
   ```
   Pastikan variabel `NEXT_PUBLIC_API_URL` mengarah ke alamat endpoint backend (`http://localhost:5000/api`).

4. Jalankan aplikasi frontend:
   ```bash
   npm run dev
   ```
   Aplikasi web dapat diakses melalui peramban di `http://localhost:3000`.

---

## Data Awal Pengujian (Local Seed)

Untuk keperluan pengujian lokal setelah menjalankan perintah `npx tsx prisma/seed.ts`, akun untuk masing-masing peran dibuat secara otomatis berdasarkan konfigurasi di berkas `backend/prisma/seed.ts`.

Daftar peran yang tersedia pada lingkungan pengujian:
- **Super Admin**
- **Admin PKL (Koordinator)**
- **Guru Pembimbing**
- **Pembimbing Industri (DUDI)**
- **Siswa PKL**

Kredensial akun lokal dapat diperiksa langsung pada berkas seeder tersebut. Untuk deployment ke lingkungan produksi, pastikan seluruh akun default telah diubah dan menggunakan kata sandi yang kuat.

---

## Dokumentasi Terkait

Informasi teknis lebih lanjut dapat dilihat pada berkas dokumentasi di direktori `docs`:

- [Entity Relationship Diagram (ERD)](docs/ERD.md)
- [Spesifikasi RESTful API](docs/API.md)
- [Panduan Penggunaan Antarmuka](docs/USER-GUIDE.md)
