# Dokumentasi RESTful API
## Sistem Manajemen PKL Siswa SMK RPL

Base URL: `http://localhost:5000/api`

---

### 1. Autentikasi & Akun
* `POST /auth/login` - Login email/username dan password $\to$ Mengembalikan JWT Token & Profil Pengguna.
* `GET /auth/me` - Mendapatkan profil pengguna yang sedang login (Header: `Authorization: Bearer <token>`).
* `PUT /auth/profile` - Mengubah nama, kontak telepon, atau mengganti password.
* `GET /auth/demo-accounts` - Mendapatkan daftar akun demo siap pakai untuk 5 role.

### 2. Master Data Siswa
* `GET /students` - Menampilkan seluruh siswa (Query: `search`, `className`, `status`).
* `GET /students/:id` - Menampilkan detail profil siswa beserta riwayat penempatannya.
* `POST /students` - Menambahkan data siswa baru.
* `PUT /students/:id` - Memperbarui data siswa.
* `DELETE /students/:id` - Menghapus data siswa.

### 3. Master Data Guru Pembimbing
* `GET /teachers` - Menampilkan seluruh guru pembimbing sekolah.
* `GET /teachers/:id` - Menampilkan profil guru dan daftar siswa bimbingan.
* `POST /teachers` - Menambahkan data guru pembimbing baru.
* `PUT /teachers/:id` - Mengubah data guru.
* `DELETE /teachers/:id` - Menghapus data guru.

### 4. Data Perusahaan (DUDI) & Mentor
* `GET /companies` - Menampilkan seluruh perusahaan mitra dan kuota siswa.
* `POST /companies` - Mendaftarkan perusahaan mitra baru.
* `PUT /companies/:id` - Memperbarui data perusahaan.
* `DELETE /companies/:id` - Menghapus perusahaan.
* `POST /companies/supervisors` - Mendaftarkan akun mentor/pembimbing industri.

### 5. Penempatan & Periode PKL
* `GET /placements/periods` - Menampilkan kalender periode PKL.
* `POST /placements/periods` - Membuat periode PKL baru.
* `GET /placements` - Menampilkan daftar penempatan siswa di perusahaan.
* `POST /placements` - Menghubungkan Siswa $\to$ DUDI $\to$ Guru $\to$ Mentor.
* `PUT /placements/:id` - Mengubah status/detail penempatan.
* `DELETE /placements/:id` - Menghapus penempatan.

### 6. Absensi & Presensi Web
* `GET /attendance/today` - Cek status kehadiran siswa hari ini.
* `POST /attendance/check-in` - Absen masuk harian (Otomatis deteksi status Hadir / Terlambat).
* `POST /attendance/check-out` - Absen pulang harian.
* `POST /attendance/leave` - Pengajuan izin/sakit dengan upload bukti lampiran (Multer).
* `GET /attendance/list` - Rekapitulasi absensi dengan ringkasan jumlah hadir/izin/sakit/alpa.

### 7. Jurnal Harian & Review
* `GET /journals` - Menampilkan riwayat jurnal harian (Filter: `status`, `studentId`).
* `POST /journals` - Siswa membuat jurnal harian baru + upload foto dokumentasi.
* `PUT /journals/:id` - Mengedit jurnal harian / mengubah draf.
* `PATCH /journals/:id/review` - Guru / Mentor menyetujui (`DISETUJUI`) atau meminta revisi (`PERLU_REVISI`).
* `POST /journals/:id/comments` - Menambahkan komentar bimbingan pada jurnal.

### 8. Monitoring Lapangan
* `GET /monitoring` - Menampilkan catatan kunjungan monitoring guru.
* `POST /monitoring` - Guru mencatat hasil observasi, status siswa (`NORMAL`, `PERLU_REVIEW`, `BERMASALAH`), dan tindak lanjut.
* `DELETE /monitoring/:id` - Menghapus catatan monitoring.

### 9. Penilaian Terpadu & Laporan PDF
* `GET /assessments/placement/:placementId` - Mengambil nilai sekolah, nilai DUDI, kalkulasi gabungan, dan predikat otomatis.
* `POST /assessments` - Menyimpan rubrik penilaian (Sekolah / Industri).
* `GET /reports/recap` - Rekapitulasi tabel nilai dan kehadiran seluruh siswa.
* `GET /reports/pdf/:placementId` - Download lembar penilaian dan laporan PKL format PDF resmi siap cetak.
