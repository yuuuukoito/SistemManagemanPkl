# Panduan Pengguna (User Guide)
## Sistem Manajemen PKL Siswa SMK RPL

Aplikasi ini menyediakan antarmuka khusus sesuai peran masing-masing:

---

### 1. Peran Super Admin & Admin PKL (Koordinator Sekolah)
* **Kredensial Default**: Dibuat melalui seed database lokal (sesuai `backend/prisma/seed.ts`).
* **Akses & Fitur**:
  1. **Master Data Siswa**: Tambah, edit, cari, dan hapus data siswa SMK.
  2. **Master Guru**: Daftarkan guru pembimbing sekolah yang akan membimbing siswa.
  3. **Perusahaan Mitra (DUDI)**: Daftarkan perusahaan tempat PKL, kuota, serta akun mentor industri.
  4. **Periode PKL**: Buat tahun ajaran dan rentang waktu pelaksanaan magang.
  5. **Penempatan Siswa**: Hubungkan siswa dengan tempat DUDI, guru pembimbing, dan mentor.
  6. **Rekapitulasi & Laporan PDF**: Pantau nilai akhir dan cetak lembar evaluasi resmi.

---

### 2. Peran Siswa PKL
* **Kredensial Default**: Dibuat melalui seed database lokal atau ditambahkan oleh Administrator.
* **Akses & Fitur**:
  1. **Dashboard Siswa**: Melihat informasi DUDI tempat bertugas, nama guru pembimbing, dan mentor.
  2. **Absensi Web**: Klik tombol **Absen Masuk** saat tiba di kantor dan **Absen Pulang** saat selesai bertugas. Tersedia form pengajuan **Izin/Sakit** jika berhalangan hadir.
  3. **Jurnal Harian**: Tulis judul tugas, deskripsi pekerjaan, kendala, hasil, dan upload foto dokumentasi kerja harian.

---

### 3. Peran Guru Pembimbing Sekolah
* **Kredensial Default**: Dibuat melalui seed database lokal atau ditambahkan oleh Administrator.
* **Akses & Fitur**:
  1. **Review Jurnal Siswa**: Menyetujui (*Approve*) atau meminta revisi (*Reject with comment*) atas jurnal yang diunggah siswa bimbingannya.
  2. **Monitoring Lapangan**: Catat hasil kunjungan monitoring ke industri, kondisi adaptasi siswa, dan rencana tindak lanjut.
  3. **Penilaian Sekolah**: Input nilai aspek kedisiplinan, kerapian jurnal, etika komunikasi, dan laporan PKL (Bobot 40%).

---

### 4. Peran Pembimbing Industri (DUDI / Mentor)
* **Kredensial Default**: Dibuat melalui seed database lokal atau didaftarkan pada menu Perusahaan.
* **Akses & Fitur**:
  1. **Dashboard DUDI**: Melihat daftar siswa yang bertugas di divisinya.
  2. **Validasi Jurnal**: Meninjau pekerjaan harian siswa di kantor.
  3. **Penilaian Industri**: Memberikan penilaian aspek kompetensi teknis, inisiatif, tanggung jawab, dan kerjasama tim (Bobot 60%).
