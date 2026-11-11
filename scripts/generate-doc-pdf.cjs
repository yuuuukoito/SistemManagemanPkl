const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const mdPath = path.join(rootDir, 'DOKUMENTASI_SISTEM_LENGKAP.md');
const tempHtmlPath = path.join(__dirname, 'temp_doc_render.html');
const outputPdfPath = path.join(rootDir, 'DOKUMENTASI_SISTEM_LENGKAP.pdf');
const frontendPdfPath = path.join(rootDir, 'frontend/public/DOKUMENTASI_SISTEM_LENGKAP.pdf');

// Read the latest markdown to keep content in sync
let changelogRows = `
      <tr>
        <td><strong>12 Okt 2026</strong></td>
        <td><strong>Notifikasi Toast Modern</strong></td>
        <td>Mengubah desain popup notifikasi menjadi banner push notification ramping ala smartphone & desktop, menghilangkan latar gelap yang berlebihan, dan melembutkan nada notifikasi.</td>
      </tr>
      <tr>
        <td><strong>12 Okt 2026</strong></td>
        <td><strong>Modal Penempatan PKL</strong></td>
        <td>Mengurutkan daftar siswa di modal pembuatan penempatan PKL secara alfabetis (A–Z) dan menambahkan filter dropdown pilihan Jurusan agar admin mudah mengelompokkan siswa.</td>
      </tr>
      <tr>
        <td><strong>12 Okt 2026</strong></td>
        <td><strong>Pembersihan Data Dummy</strong></td>
        <td>Menghilangkan hardcoded teks nama sekolah (*"SMK Muhammadiyah Pakem"*), persentase palsu 100%, dan badge default agar dashboard murni menampilkan data riil database.</td>
      </tr>
      <tr>
        <td><strong>12 Okt 2026</strong></td>
        <td><strong>Dokumen Master Sistem (PDF)</strong></td>
        <td>Menerbitkan buku panduan resmi arsitektur sistem, peta fitur ke kodingan, dan format dokumen PDF berkualitas tinggi yang siap diunduh dan dicetak secara otomatis.</td>
      </tr>
`;

const htmlContent = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Dokumentasi Sistem Manajemen PKL (PantauPKL)</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');

    @page {
      size: A4;
      margin: 18mm 16mm 18mm 16mm;
      @bottom-right {
        content: counter(page);
        font-family: 'Plus Jakarta Sans', sans-serif;
        font-size: 9pt;
        color: #94a3b8;
      }
    }

    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #1e293b;
      background: #ffffff;
      line-height: 1.55;
      font-size: 10pt;
      margin: 0;
      padding: 0;
    }

    .doc-header {
      border-bottom: 2.5px solid #00695c;
      padding-bottom: 16px;
      margin-bottom: 24px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }

    .doc-brand {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .brand-icon {
      width: 44px;
      height: 44px;
      background: linear-gradient(135deg, #00695c, #004d40);
      color: white;
      font-weight: 800;
      font-size: 20pt;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 12px;
    }

    .brand-title h1 {
      margin: 0;
      font-size: 18pt;
      font-weight: 800;
      color: #0f172a;
      letter-spacing: -0.5px;
    }

    .brand-title p {
      margin: 3px 0 0 0;
      font-size: 9.5pt;
      color: #64748b;
      font-weight: 500;
    }

    .doc-meta {
      text-align: right;
      font-size: 8.5pt;
      color: #64748b;
      line-height: 1.4;
    }

    .badge-doc {
      display: inline-block;
      background: #e6f4ea;
      color: #00695c;
      font-weight: 700;
      padding: 3px 9px;
      border-radius: 6px;
      font-size: 8pt;
      margin-bottom: 4px;
      border: 1px solid #b7e1cd;
    }

    h2 {
      color: #0f172a;
      font-size: 13pt;
      font-weight: 800;
      margin: 22px 0 10px 0;
      padding-bottom: 6px;
      border-bottom: 1.5px solid #e2e8f0;
      display: flex;
      align-items: center;
      gap: 8px;
      page-break-after: avoid;
    }

    h2 .num {
      color: #00695c;
      font-size: 11pt;
    }

    h3 {
      color: #1e293b;
      font-size: 11pt;
      font-weight: 700;
      margin: 14px 0 6px 0;
      page-break-after: avoid;
    }

    p {
      margin: 0 0 8px 0;
      color: #334155;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      margin: 10px 0 16px 0;
      font-size: 8.5pt;
      page-break-inside: auto;
    }

    tr {
      page-break-inside: avoid;
      page-break-after: auto;
    }

    th {
      background: #f1f5f9;
      color: #0f172a;
      font-weight: 700;
      text-align: left;
      padding: 7px 9px;
      border: 1px solid #cbd5e1;
      font-size: 8pt;
      text-transform: uppercase;
      letter-spacing: 0.3px;
    }

    td {
      padding: 6px 9px;
      border: 1px solid #e2e8f0;
      vertical-align: top;
      color: #334155;
    }

    tr:nth-child(even) td {
      background: #f8fafc;
    }

    code {
      font-family: 'JetBrains Mono', Consolas, monospace;
      font-size: 8pt;
      background: #f1f5f9;
      color: #095847;
      padding: 1.5px 4.5px;
      border-radius: 4px;
      border: 1px solid #e2e8f0;
      word-break: break-all;
    }

    pre {
      font-family: 'JetBrains Mono', Consolas, monospace;
      font-size: 8pt;
      background: #0f172a;
      color: #e2e8f0;
      padding: 10px 12px;
      border-radius: 8px;
      margin: 8px 0 12px 0;
      overflow-x: auto;
      line-height: 1.45;
      page-break-inside: avoid;
    }

    .callout {
      background: #f8fafc;
      border-left: 4px solid #00695c;
      padding: 10px 12px;
      border-radius: 0 8px 8px 0;
      margin: 10px 0 14px 0;
      font-size: 9pt;
      color: #334155;
      border-top: 1px solid #e2e8f0;
      border-right: 1px solid #e2e8f0;
      border-bottom: 1px solid #e2e8f0;
    }

    .callout-title {
      font-weight: 700;
      color: #00695c;
      margin-bottom: 3px;
      font-size: 9pt;
    }

    .flow-steps {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin: 10px 0 16px 0;
      page-break-inside: avoid;
    }

    .step-item {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      padding: 8px 12px;
      border-radius: 8px;
    }

    .step-badge {
      background: #00695c;
      color: white;
      font-weight: 800;
      font-size: 8pt;
      padding: 2px 7px;
      border-radius: 6px;
      shrink: 0;
    }

    .step-text {
      font-size: 8.5pt;
      color: #1e293b;
    }

    .role-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin: 10px 0 16px 0;
      page-break-inside: avoid;
    }

    .role-card {
      border: 1px solid #e2e8f0;
      background: #ffffff;
      border-radius: 8px;
      padding: 10px;
    }

    .role-card h4 {
      margin: 0 0 6px 0;
      font-size: 9.5pt;
      color: #0f172a;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .role-card ul {
      margin: 0;
      padding-left: 18px;
      font-size: 8.5pt;
      color: #475569;
    }

    .role-card li {
      margin-bottom: 3px;
    }

    .page-break {
      page-break-before: always;
    }
  </style>
</head>
<body>

  <!-- HEADER DOKUMEN -->
  <div class="doc-header">
    <div class="doc-brand">
      <div class="brand-icon">P</div>
      <div class="brand-title">
        <h1>BUKU PANDUAN & ARSITEKTUR SISTEM</h1>
        <p>Sistem Manajemen Praktik Kerja Lapangan (PantauPKL • 2026)</p>
      </div>
    </div>
    <div class="doc-meta">
      <span class="badge-doc">DOKUMEN RESMI PENGEMBANGAN</span><br>
      <strong>Versi Dokumen:</strong> 1.0 (Oktober 2026)<br>
      <strong>Status:</strong> Teruji & Sinkron dengan Kode Aktif
    </div>
  </div>

  <div class="callout">
    <div class="callout-title">📌 Tujuan Dokumen</div>
    Dokumen ini adalah panduan lengkap (*Master Technical Guide*) yang menjelaskan seluruh teknologi pembuat web, alur sistem, serta <strong>pemetaan hubungan antara setiap fitur di layar dengan letak file kodingannya di frontend, backend, hingga tabel database</strong>.
  </div>

  <!-- BAGIAN 1: TEKNOLOGI -->
  <h2><span class="num">01.</span> TEKNOLOGI PEMBUAT WEB (TECH STACK)</h2>
  <p>Aplikasi dibangun dengan arsitektur <strong>Modern Fullstack Monorepo</strong> di mana tampilan antarmuka (frontend) dan server logika (backend) dipisahkan secara modular:</p>

  <table>
    <thead>
      <tr>
        <th style="width: 22%;">Komponen</th>
        <th style="width: 26%;">Teknologi yang Digunakan</th>
        <th>Penjelasan & Fungsi Teknis</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Frontend (Tampilan)</strong></td>
        <td><code>Next.js 15 (App Router)</code></td>
        <td>Framework React modern berkecepatan tinggi yang mendukung Server Components, Client Components, dan navigasi instan tanpa refresh penuh.</td>
      </tr>
      <tr>
        <td><strong>Bahasa Frontend</strong></td>
        <td><code>TypeScript</code></td>
        <td>JavaScript dengan pengetikan statis ketat (Type Safety) untuk mencegah bug dan menjamin akurasi data.</td>
      </tr>
      <tr>
        <td><strong>Styling / Desain</strong></td>
        <td><code>Tailwind CSS v4 + Vanilla CSS</code></td>
        <td>Utility CSS modern yang membuat antarmuka bersih, elegan, dan 100% responsif di HP Android/iOS, tablet, maupun layar desktop.</td>
      </tr>
      <tr>
        <td><strong>Ikon Antarmuka</strong></td>
        <td><code>Lucide React Icons</code></td>
        <td>Ikon grafis SVG modern berukuran ringan untuk tombol, menu navigasi, dan indikator status.</td>
      </tr>
      <tr>
        <td><strong>Backend (Server)</strong></td>
        <td><code>Node.js + Express.js (TypeScript)</code></td>
        <td>Server RESTful API berkinerja tinggi yang memproses autentikasi, presensi, jurnal, dan penilaian.</td>
      </tr>
      <tr>
        <td><strong>ORM (Database Bridge)</strong></td>
        <td><code>Prisma ORM</code></td>
        <td>Penghubung database berbasis kode TypeScript, memudahkan query relasional tanpa SQL manual yang rawan kesalahan.</td>
      </tr>
      <tr>
        <td><strong>Database (Basis Data)</strong></td>
        <td><code>MySQL (XAMPP Server 3306)</code></td>
        <td>Basis data relasional tempat menyimpan akun pengguna, siswa, kehadiran harian, jurnal, koordinat GPS, dan nilai evaluasi.</td>
      </tr>
      <tr>
        <td><strong>Keamanan & Auth</strong></td>
        <td><code>JWT (JSON Web Token) + Bcrypt</code></td>
        <td>Autentikasi sesi berbasis token terenkripsi dengan proteksi Role-Based Access Control (RBAC).</td>
      </tr>
      <tr>
        <td><strong>Upload Berkas</strong></td>
        <td><code>Multer</code></td>
        <td>Middleware penanganan penyimpanan berkas foto bukti kehadiran dan foto dokumentasi logbook siswa.</td>
      </tr>
      <tr>
        <td><strong>Laporan Dokumen</strong></td>
        <td><code>PDFKit</code></td>
        <td>Mesin pembuat berkas PDF otomatis untuk mencetak lembar penilaian resmi dan rekapitulasi nilai akhir.</td>
      </tr>
      <tr>
        <td><strong>Koneksi HP Siswa</strong></td>
        <td><code>Cloudflare Tunnel / WiFi LAN</code></td>
        <td>Jalur akses lokal dan tunneling agar web bisa diakses dan diuji langsung dari smartphone siswa di jaringan WiFi.</td>
      </tr>
    </tbody>
  </table>

  <!-- BAGIAN 2: PERAN PENGGUNA -->
  <h2><span class="num">02.</span> PERAN PENGGUNA & HAK AKSES (MULTI-ROLE)</h2>
  <div class="role-grid">
    <div class="role-card">
      <h4>👑 Super Admin & Admin PKL</h4>
      <ul>
        <li>Mengelola master data siswa, guru pembimbing, dan mitra industri (DUDI).</li>
        <li>Membuat gelombang/periode PKL dan mengalokasikan penempatan siswa.</li>
        <li>Memantau statistik kedisiplinan dan mencetak rekap nilai resmi.</li>
        <li>Mengelola akun pengguna (reset password, aktivasi/nonaktifkan).</li>
      </ul>
    </div>
    <div class="role-card">
      <h4>🎓 Siswa PKL (Student)</h4>
      <ul>
        <li>Melakukan presensi Masuk dan Pulang secara harian berbasis web.</li>
        <li>Mengajukan status Izin atau Sakit disertai keterangan.</li>
        <li>Mengisi logbook jurnal kegiatan harian dan mengunggah foto bukti.</li>
        <li>Melihat status verifikasi jurnal dan rincian pembimbing/mentor.</li>
      </ul>
    </div>
    <div class="role-card">
      <h4>👨‍🏫 Guru Pembimbing Sekolah</h4>
      <ul>
        <li>Melihat daftar siswa bimbingan dan tempat penugasan DUDI.</li>
        <li>Memeriksa, menyetujui, atau meminta revisi jurnal harian siswa.</li>
        <li>Mencatat hasil kunjungan monitoring langsung ke tempat PKL.</li>
        <li>Menginput nilai evaluasi aspek sekolah (bobot 40%).</li>
      </ul>
    </div>
    <div class="role-card">
      <h4>🏢 Mentor Industri (DUDI)</h4>
      <ul>
        <li>Memantau kehadiran dan kedisiplinan siswa di divisinya.</li>
        <li>Memvalidasi pekerjaan dan pencapaian kerja harian siswa.</li>
        <li>Memberikan penilaian kompetensi teknis dan inisiatif (bobot 60%).</li>
      </ul>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- BAGIAN 3: ALUR KERJA SISTEM -->
  <h2><span class="num">03.</span> ALUR KERJA SISTEM (WORKFLOW)</h2>
  <div class="flow-steps">
    <div class="step-item">
      <span class="step-badge">TAHAP 1</span>
      <div class="step-text">
        <strong>Pendaftaran Master & Penempatan Siswa:</strong> Admin mendaftarkan data siswa, guru, dan mitra DUDI. Selanjutnya, admin membuka menu <em>Penempatan PKL</em>, memilih siswa secara kelompok (dengan fitur urut abjad & filter jurusan), lalu memasangkan mereka ke perusahaan dan guru pembimbing.
      </div>
    </div>
    <div class="step-item">
      <span class="step-badge">TAHAP 2</span>
      <div class="step-text">
        <strong>Presensi Harian Siswa:</strong> Setiap hari kerja, siswa menekan tombol <em>Absen Masuk</em> saat tiba di lokasi kerja dan <em>Absen Pulang</em> saat jam kerja berakhir. Jika berhalangan, siswa dapat mengajukan form <em>Sakit</em> atau <em>Izin</em>.
      </div>
    </div>
    <div class="step-item">
      <span class="step-badge">TAHAP 3</span>
      <div class="step-text">
        <strong>Pengisian & Verifikasi Jurnal Harian:</strong> Siswa menulis judul pekerjaan, ringkasan tugas, kendala yang dihadapi, dan mengunggah foto dokumentasi. Guru dan Mentor menerima notifikasi lalu memberikan persetujuan (<em>Approve</em>) atau catatan revisi.
      </div>
    </div>
    <div class="step-item">
      <span class="step-badge">TAHAP 4</span>
      <div class="step-text">
        <strong>Monitoring Kunjungan Guru:</strong> Guru pembimbing sekolah mengunjungi tempat magang dan menginput catatan monitoring lapangan (kondisi adaptasi siswa, fasilitas kerja, dan catatan pembimbing industri).
      </div>
    </div>
    <div class="step-item">
      <span class="step-badge">TAHAP 5</span>
      <div class="step-text">
        <strong>Penilaian Gabungan & Cetak Sertifikat/Laporan:</strong> Guru menginput nilai aspek sekolah (bobot 40%), Mentor menginput nilai aspek industri (bobot 60%). Sistem menghitung nilai akhir secara otomatis (<code>Nilai Akhir = 40% Guru + 60% Industri</code>) dan siap dicetak dalam format PDF resmi ber-kop surat.
      </div>
    </div>
  </div>

  <!-- BAGIAN 4: PETA FITUR KE KODINGAN -->
  <h2><span class="num">04.</span> PETA FITUR KE KODINGAN (FEATURE TO CODE MAP)</h2>
  <p>Tabel ini adalah panduan navigasi kode untuk melihat file mana yang bertanggung jawab atas setiap fitur yang ada di web:</p>

  <table>
    <thead>
      <tr>
        <th style="width: 20%;">Fitur di Layar Web</th>
        <th style="width: 32%;">Halaman / Komponen Frontend</th>
        <th style="width: 30%;">Controller & Rute Backend</th>
        <th style="width: 18%;">Tabel Database</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Login & Quick Demo</strong></td>
        <td><code>frontend/src/app/login/page.tsx</code><br><code>frontend/src/app/login/LoginClient.tsx</code></td>
        <td><code>backend/src/controllers/authController.ts</code><br><code>backend/src/routes/authRoutes.ts</code></td>
        <td><code>users</code></td>
      </tr>
      <tr>
        <td><strong>Navbar & Notifikasi Toast</strong></td>
        <td><code>frontend/src/components/layout/Navbar.tsx</code><br><code>frontend/src/components/common/ToastNotification.tsx</code></td>
        <td><code>backend/src/controllers/notificationController.ts</code><br><code>backend/src/routes/notificationRoutes.ts</code></td>
        <td><code>notifications</code></td>
      </tr>
      <tr>
        <td><strong>Dashboard Siswa</strong></td>
        <td><code>frontend/src/app/siswa/dashboard/page.tsx</code></td>
        <td><code>backend/src/controllers/dashboardController.ts</code></td>
        <td><code>students</code>, <code>placements</code>, <code>attendance</code></td>
      </tr>
      <tr>
        <td><strong>Dashboard Guru</strong></td>
        <td><code>frontend/src/app/guru/dashboard/page.tsx</code></td>
        <td><code>backend/src/controllers/dashboardController.ts</code></td>
        <td><code>teachers</code>, <code>placements</code>, <code>attendance</code></td>
      </tr>
      <tr>
        <td><strong>Dashboard Industri (DUDI)</strong></td>
        <td><code>frontend/src/app/industri/dashboard/page.tsx</code></td>
        <td><code>backend/src/controllers/dashboardController.ts</code></td>
        <td><code>company_supervisors</code>, <code>placements</code></td>
      </tr>
      <tr>
        <td><strong>Dashboard Admin PKL</strong></td>
        <td><code>frontend/src/app/admin/dashboard/page.tsx</code></td>
        <td><code>backend/src/controllers/dashboardController.ts</code></td>
        <td>Semua tabel (agregasi data)</td>
      </tr>
      <tr>
        <td><strong>Master Data Siswa</strong></td>
        <td><code>frontend/src/app/admin/siswa/page.tsx</code></td>
        <td><code>backend/src/controllers/studentController.ts</code><br><code>backend/src/routes/studentRoutes.ts</code></td>
        <td><code>students</code>, <code>users</code></td>
      </tr>
      <tr>
        <td><strong>Master Data Guru</strong></td>
        <td><code>frontend/src/app/admin/guru/page.tsx</code></td>
        <td><code>backend/src/controllers/teacherController.ts</code><br><code>backend/src/routes/teacherRoutes.ts</code></td>
        <td><code>teachers</code>, <code>users</code></td>
      </tr>
      <tr>
        <td><strong>Master Perusahaan (DUDI)</strong></td>
        <td><code>frontend/src/app/admin/perusahaan/page.tsx</code></td>
        <td><code>backend/src/controllers/companyController.ts</code><br><code>backend/src/routes/companyRoutes.ts</code></td>
        <td><code>companies</code>, <code>company_supervisors</code></td>
      </tr>
      <tr>
        <td><strong>Master Periode PKL</strong></td>
        <td><code>frontend/src/app/admin/periode/page.tsx</code></td>
        <td><code>backend/src/controllers/placementController.ts</code><br><code>backend/src/routes/placementRoutes.ts</code></td>
        <td><code>internship_periods</code></td>
      </tr>
      <tr>
        <td><strong>Penempatan Siswa (Modal & Tabel)</strong></td>
        <td><code>frontend/src/app/admin/penempatan/page.tsx</code></td>
        <td><code>backend/src/controllers/placementController.ts</code><br><code>backend/src/routes/placementRoutes.ts</code></td>
        <td><code>placements</code>, <code>students</code>, <code>companies</code></td>
      </tr>
      <tr>
        <td><strong>Presensi & Radar Lokasi</strong></td>
        <td><code>frontend/src/app/siswa/absensi/page.tsx</code></td>
        <td><code>backend/src/controllers/attendanceController.ts</code><br><code>backend/src/routes/attendanceRoutes.ts</code></td>
        <td><code>attendance</code>, <code>placements</code></td>
      </tr>
      <tr>
        <td><strong>Jurnal Harian Siswa</strong></td>
        <td><code>frontend/src/app/siswa/jurnal/page.tsx</code></td>
        <td><code>backend/src/controllers/journalController.ts</code><br><code>backend/src/routes/journalRoutes.ts</code></td>
        <td><code>daily_journals</code>, <code>journal_attachments</code></td>
      </tr>
      <tr>
        <td><strong>Review Jurnal (Guru & DUDI)</strong></td>
        <td><code>frontend/src/app/guru/review-jurnal/[id]/page.tsx</code><br><code>frontend/src/app/industri/jurnal/page.tsx</code></td>
        <td><code>backend/src/controllers/journalController.ts</code> (reviewJournal)</td>
        <td><code>daily_journals</code>, <code>notifications</code></td>
      </tr>
      <tr>
        <td><strong>Monitoring Lapangan</strong></td>
        <td><code>frontend/src/app/guru/monitoring/page.tsx</code></td>
        <td><code>backend/src/controllers/monitoringController.ts</code></td>
        <td><code>monitorings</code>, <code>placements</code></td>
      </tr>
      <tr>
        <td><strong>Penilaian Aspek Sekolah</strong></td>
        <td><code>frontend/src/app/guru/penilaian/page.tsx</code></td>
        <td><code>backend/src/controllers/assessmentController.ts</code></td>
        <td><code>assessments</code>, <code>assessment_details</code></td>
      </tr>
      <tr>
        <td><strong>Penilaian Aspek Industri</strong></td>
        <td><code>frontend/src/app/industri/penilaian/page.tsx</code></td>
        <td><code>backend/src/controllers/assessmentController.ts</code></td>
        <td><code>assessments</code>, <code>assessment_details</code></td>
      </tr>
      <tr>
        <td><strong>Cetak Laporan / Rekap PDF</strong></td>
        <td><code>frontend/src/app/admin/penilaian/page.tsx</code></td>
        <td><code>backend/src/utils/pdfGenerator.ts</code><br><code>backend/src/controllers/assessmentController.ts</code></td>
        <td><code>assessments</code>, <code>students</code></td>
      </tr>
      <tr>
        <td><strong>Manajemen Akun Pengguna</strong></td>
        <td><code>frontend/src/app/admin/users/page.tsx</code></td>
        <td><code>backend/src/controllers/userController.ts</code></td>
        <td><code>users</code></td>
      </tr>
      <tr>
        <td><strong>Profil & Ganti Sandi</strong></td>
        <td><code>frontend/src/app/profil/page.tsx</code><br><code>frontend/src/app/profil/ProfilFormClient.tsx</code></td>
        <td><code>backend/src/controllers/authController.ts</code></td>
        <td><code>users</code></td>
      </tr>
    </tbody>
  </table>

  <div class="page-break"></div>

  <!-- BAGIAN 5: STRUKTUR FOLDER -->
  <h2><span class="num">05.</span> STRUKTUR FOLDER & PENJELASAN BERKAS</h2>
  <pre>SistemManagemanPkl/
├── backend/                      # Server REST API (Node.js + Express + TypeScript)
│   ├── prisma/
│   │   ├── schema.prisma         # Definisi model database MySQL & relasi antar-tabel
│   │   └── seed.ts               # Data awal otomatis (Admin, Guru, Siswa, Mitra PKL)
│   ├── public/uploads/           # Folder penyimpanan file foto presensi & jurnal
│   └── src/
│       ├── config/               # Koneksi database Prisma & variabel lingkungan (.env)
│       ├── controllers/          # Logika pemrosesan data untuk setiap fitur
│       ├── middleware/           # Autentikasi JWT, proteksi role, dan upload multer
│       ├── routes/               # Pendaftaran URL endpoint API (/api/...)
│       ├── utils/                # Helper perhitungan nilai & pembuat dokumen PDF
│       └── server.ts / index.ts  # Titik masuk utama server backend
│
├── frontend/                     # Antarmuka Pengguna Web (Next.js 15)
│   ├── public/                   # Logo PantauPKL, gambar, icon manifest
│   └── src/
│       ├── app/                  # Rute halaman (App Router)
│       │   ├── admin/            # Halaman admin (master data, penempatan, rekap)
│       │   ├── guru/             # Halaman guru (monitoring, review jurnal, nilai)
│       │   ├── industri/         # Halaman mentor DUDI (absensi, verifikasi jurnal, nilai)
│       │   ├── siswa/            # Halaman siswa (absen masuk/pulang, jurnal harian)
│       │   ├── login/            # Halaman autentikasi & tombol demo instan
│       │   └── globals.css       # Token tema warna & konfigurasi CSS global
│       ├── components/           # Komponen UI modular (Navbar, Sidebar, Toast, Logo)
│       └── lib/                  # Klien pemanggil API, context autentikasi & toast
│
└── docs/                         # Arsip dokumentasi pelengkap (API, ERD, User Guide)</pre>

  <!-- BAGIAN 6: BASIS DATA -->
  <h2><span class="num">06.</span> BASIS DATA & RELASI TABEL (DATABASE SCHEMA)</h2>
  <p>Berikut adalah ikhtisar entitas tabel utama pada database MySQL (<code>schema.prisma</code>):</p>
  <ul>
    <li><code>users</code> : Tabel induk autentikasi akun (email, password hash, role, status aktif).</li>
    <li><code>students</code> : Data biodata siswa (NIS, NISN, kelas, jurusan, kontak, alamat, id user).</li>
    <li><code>teachers</code> : Data biodata guru pembimbing sekolah (NIP, nama, kontak, jabatan).</li>
    <li><code>companies</code> : Data mitra industri/DUDI (nama PT/CV, alamat, kuota, koordinat GPS untuk geofence).</li>
    <li><code>company_supervisors</code> : Data pembimbing lapangan industri (mentor DUDI, divisi kerja).</li>
    <li><code>internship_periods</code> : Data gelombang periode PKL (semester, tahun ajaran, rentang tanggal).</li>
    <li><code>placements</code> : Tabel pusat yang menghubungkan Siswa + Perusahaan DUDI + Guru + Mentor.</li>
    <li><code>attendance</code> : Catatan presensi harian (status HADIR/SAKIT/IZIN/ALPA, GPS, foto bukti).</li>
    <li><code>daily_journals</code> : Catatan logbook harian siswa (kegiatan, kendala, status approval guru/mentor).</li>
    <li><code>monitorings</code> : Catatan laporan kunjungan monitoring guru pembimbing ke lokasi industri.</li>
    <li><code>assessments</code> & <code>assessment_details</code> : Tabel nilai evaluasi gabungan (Sekolah 40% + Industri 60%).</li>
    <li><code>notifications</code> : Tabel notifikasi in-app untuk pesan sistem, jurnal baru, dan pengumuman.</li>
  </ul>

  <!-- BAGIAN 7: CARA MENJALANKAN -->
  <h2><span class="num">07.</span> PANDUAN MENJALANKAN SISTEM</h2>
  <div class="callout">
    <strong>💡 Cara Menjalankan Terbaik (Bisa Diakses HP & Komputer):</strong><br>
    Buka terminal root proyek dan jalankan perintah:
    <pre style="margin: 6px 0 2px 0;">npm run dev:hp</pre>
    Perintah ini akan menjalankan frontend Next.js sekaligus membuat tautan WiFi lokal dan Cloudflare Tunnel agar web bisa dibuka di HP siswa secara instan.
  </div>

  <p><strong>Menjalankan Layanan Secara Terpisah:</strong></p>
  <ul>
    <li><strong>Backend API</strong> (Port 5000): <code>cd backend && npm run dev</code></li>
    <li><strong>Frontend Web</strong> (Port 3000): <code>cd frontend && npm run dev</code></li>
    <li><strong>Sinkronisasi Database MySQL</strong>: <code>cd backend && npx prisma db push</code></li>
    <li><strong>Buka Tabel Visual (Prisma Studio)</strong>: <code>cd backend && npx prisma studio</code></li>
  </ul>

  <!-- BAGIAN 8: CHANGELOG -->
  <h2><span class="num">08.</span> LOG RIWAYAT PEMBARUAN (CHANGELOG)</h2>
  <table>
    <thead>
      <tr>
        <th style="width: 18%;">Tanggal</th>
        <th style="width: 25%;">Fitur / Komponen</th>
        <th>Penjelasan Perubahan</th>
      </tr>
    </thead>
    <tbody>
      ${changelogRows}
    </tbody>
  </table>

  <div style="margin-top: 24px; padding-top: 12px; border-top: 1px solid #e2e8f0; text-align: center; font-size: 8pt; color: #94a3b8;">
    Sistem Manajemen PKL (PantauPKL) • Dokumen Arsitektur Sistem 2026 • Dicetak secara otomatis
  </div>

</body>
</html>
`;

fs.writeFileSync(tempHtmlPath, htmlContent, 'utf8');

const edgeExecutable = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const cmd = `"${edgeExecutable}" --headless --disable-gpu --run-all-compositor-stages-before-draw --no-pdf-header-footer --print-to-pdf="${outputPdfPath}" "${tempHtmlPath}"`;

try {
  execSync(cmd, { stdio: 'inherit' });
  fs.copyFileSync(outputPdfPath, frontendPdfPath);
  console.log('✅ PDF berhasil diperbarui di:');
  console.log(' - ' + outputPdfPath);
  console.log(' - ' + frontendPdfPath);
  
  if (fs.existsSync(tempHtmlPath)) {
    fs.unlinkSync(tempHtmlPath);
  }
} catch (err) {
  console.error('Gagal memperbarui PDF:', err);
  process.exit(1);
}
