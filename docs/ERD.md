# Entity Relationship Diagram (ERD) & Struktur Database
## Sistem Manajemen PKL Siswa SMK RPL (Versi 1.0 • 2026)

### 1. Relasi Konseptual
```
USER ───┬─── STUDENT ─────── PLACEMENT ───┬─── ATTENDANCE
        ├─── TEACHER ─────────────┤        ├─── DAILY_JOURNAL ───┬─── ATTACHMENTS
        └─── COMPANY_SUPERVISOR ──┘        │                     └─── COMMENTS
                 │                         ├─── MONITORING
              COMPANY                      ├─── ASSESSMENTS ───── ASSESSMENT_DETAILS
                                           └─── REPORTS
```

---

### 2. Diagram Tabel (Mermaid)

```mermaid
erDiagram
    USERS ||--o| STUDENTS : has
    USERS ||--o| TEACHERS : has
    USERS ||--o| COMPANY_SUPERVISORS : has
    USERS ||--o{ NOTIFICATIONS : receives
    USERS ||--o{ JOURNAL_COMMENTS : writes
    
    COMPANIES ||--o{ COMPANY_SUPERVISORS : employs
    COMPANIES ||--o{ PLACEMENTS : accepts
    
    INTERNSHIP_PERIODS ||--o{ PLACEMENTS : contains
    
    STUDENTS ||--o{ PLACEMENTS : assigned_to
    STUDENTS ||--o{ ATTENDANCE : logs
    STUDENTS ||--o{ DAILY_JOURNALS : submits
    
    TEACHERS ||--o{ PLACEMENTS : supervises
    TEACHERS ||--o{ MONITORING : conducts
    
    COMPANY_SUPERVISORS ||--o{ PLACEMENTS : mentors
    
    PLACEMENTS ||--o{ ATTENDANCE : records
    PLACEMENTS ||--o{ DAILY_JOURNALS : contains
    PLACEMENTS ||--o{ MONITORING : tracks
    PLACEMENTS ||--o{ ASSESSMENTS : evaluates
    PLACEMENTS ||--o{ REPORTS : generates
    
    DAILY_JOURNALS ||--o{ JOURNAL_ATTACHMENTS : includes
    DAILY_JOURNALS ||--o{ JOURNAL_COMMENTS : receives
    
    ASSESSMENTS ||--o{ ASSESSMENT_DETAILS : details
```

---

### 3. Deskripsi 16 Tabel Database

| No | Nama Tabel | Deskripsi & Kegunaan |
|---|---|---|
| 1 | `users` | Akun autentikasi login (email, username, password hash, role). |
| 2 | `students` | Data profil siswa (NIS, NISN, kelas, jurusan, kontak, status). |
| 3 | `teachers` | Data guru pembimbing sekolah (NIP, kontak, jabatan). |
| 4 | `companies` | Data industri/DUDI mitra (nama, alamat, bidang, PIC, kuota). |
| 5 | `company_supervisors` | Data akun pembimbing lapangan/mentor dari industri. |
| 6 | `internship_periods` | Kalender periode PKL (tahun ajaran, tanggal mulai/selesai). |
| 7 | `placements` | Relasi penempatan siswa di DUDI dengan guru & mentor. |
| 8 | `attendance` | Log absensi harian web (check-in, check-out, status, izin/sakit). |
| 9 | `daily_journals` | Catatan aktivitas harian siswa (kegiatan, kendala, hasil). |
| 10 | `journal_attachments` | File foto bukti dokumentasi kegiatan kerja siswa. |
| 11 | `journal_comments` | Catatan diskusi & review jurnal antara guru, mentor & siswa. |
| 12 | `monitoring` | Catatan monitoring/kunjungan berkala guru ke DUDI. |
| 13 | `assessments` | Nilai akhir evaluasi (Sekolah 40% dan Industri 60%). |
| 14 | `assessment_details` | Rincian skor dan bobot tiap aspek penilaian. |
| 15 | `reports` | Rekapitulasi laporan hasil PKL yang di-generate sistem. |
| 16 | `notifications` | Notifikasi real-time untuk pengguna di sistem. |
