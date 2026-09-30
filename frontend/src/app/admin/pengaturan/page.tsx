'use client';

import React, { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import {
  Clock,
  MapPin,
  Save,
  CheckCircle2,
  AlertCircle,
  Copy,
  ChevronDown,
  Navigation,
  Camera,
  ShieldCheck,
  Building2,
  Users,
} from 'lucide-react';

export default function AdminPengaturanPage() {
  const [selectedCompany, setSelectedCompany] = useState('PT Telekomunikasi Indonesia Tbk (Telkom IoT)');
  const [checkInTime, setCheckInTime] = useState('08:00');
  const [checkOutTime, setCheckOutTime] = useState('17:00');
  const [toleranceMinutes, setToleranceMinutes] = useState('15');
  const [latitude, setLatitude] = useState('-7.782914');
  const [longitude, setLongitude] = useState('110.375210');
  const [radiusMeters, setRadiusMeters] = useState(50);
  const [requireSelfie, setRequireSelfie] = useState(true);
  const [message, setMessage] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('Jadwal presensi dan konfigurasi geofence PT Telkom berhasil disimpan!');
    setTimeout(() => setMessage(''), 3000);
  };

  return (
    <DashboardLayout allowedRoles={['SUPER_ADMIN', 'ADMIN_PKL']}>
      <div className="space-y-6">
        {/* Header Bar matching Page 41 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Jadwal Presensi per Mitra DUDI
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Setiap perusahaan memiliki jam kerja, shift industri, dan titik koordinat radius geofence yang berbeda-beda.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => alert('Jadwal berhasil disalin dari template.')}
              className="px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 text-slate-500" /> Salin dari DUDI Lain
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-2.5 bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-teal-900/20 cursor-pointer active:scale-95"
            >
              <CheckCircle2 className="w-4 h-4" /> Simpan Jadwal DUDI Ini
            </button>
          </div>
        </div>

        {message && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-2xl font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            {message}
          </div>
        )}

        {/* Selected Company Bar matching Page 41 */}
        <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-teal-50 text-[#00695C] flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                PERUSAHAAN TERPILIH:
              </span>
              <h2 className="text-sm font-black text-slate-900">
                PT Telekomunikasi Indonesia Tbk (Telkom IoT)
              </h2>
              <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-rose-500" /> Jl. Terban No. 34, Yogyakarta
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button className="px-3.5 py-2 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-xl text-xs font-bold text-slate-700 flex items-center gap-2 cursor-pointer">
              <span>● Ganti Mitra: PT Telkom (4 Siswa)</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>
          </div>
        </div>

        {/* Two Columns Grid matching Page 41 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Left Column: Shift Kerja & Koordinat Geofence */}
          <div className="space-y-6">
            {/* Box 1: Shift Kerja Khusus */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Shift Kerja Khusus: PT Telekomunikasi Indonesia Tbk
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Berlaku untuk 4 siswa magang divisi IoT, Optical & Network Infrastructure.
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#E6F4EA] text-[#00695C] border border-emerald-200 uppercase">
                  ● SHIFT KHUSUS TELKOM
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    Jam Masuk (Clock-In)
                  </label>
                  <input
                    type="time"
                    value={checkInTime}
                    onChange={(e) => setCheckInTime(e.target.value)}
                    className="w-full text-base font-black font-mono bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-slate-900"
                  />
                  <span className="text-[10px] text-slate-400 block mt-1">Buka absen: 06:30 - 08:15 WIB</span>
                </div>

                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    Jam Pulang (Clock-Out)
                  </label>
                  <input
                    type="time"
                    value={checkOutTime}
                    onChange={(e) => setCheckOutTime(e.target.value)}
                    className="w-full text-base font-black font-mono bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-slate-900"
                  />
                  <span className="text-[10px] text-slate-400 block mt-1">Mulai absen: 16:45 WIB</span>
                </div>
              </div>

              <div className="p-3 bg-amber-50/70 border border-amber-200/80 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-amber-900 block">Toleransi Keterlambatan</span>
                  <span className="text-[10px] text-amber-700">Lewat 08:15 WIB tercatat Terlambat</span>
                </div>
                <span className="text-xs font-black font-mono text-amber-950 px-2.5 py-1 bg-white rounded-xl border border-amber-200">
                  15 Menit
                </span>
              </div>

              {/* Hari Kerja Aktif */}
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                  Hari Kerja Aktif di PT Telkom (5 Hari Kerja):
                </span>
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
                  <span className="px-2.5 py-1 rounded-lg bg-[#E6F4EA] text-[#00695C]">Senin ✓</span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#E6F4EA] text-[#00695C]">Selasa ✓</span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#E6F4EA] text-[#00695C]">Rabu ✓</span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#E6F4EA] text-[#00695C]">Kamis ✓</span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#E6F4EA] text-[#00695C]">Jumat ✓</span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-400">Sabtu (Off)</span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-400">Minggu (Off)</span>
                </div>
                <span className="text-[10px] text-slate-400 block mt-2">Istirahat: 12:00 - 13:00 WIB</span>
              </div>
            </div>

            {/* Box 2: Koordinat Fisik & Radius Geofence */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-4">
              <div>
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Koordinat Fisik & Radius Geofence Kantor Telkom Terban
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Siswa wajib berada dalam radius ini saat menekan tombol presensi di HP.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    Latitude Kantor Telkom:
                  </label>
                  <input
                    type="text"
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                    className="w-full text-xs font-mono font-bold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    Longitude Kantor Telkom:
                  </label>
                  <input
                    type="text"
                    value={longitude}
                    onChange={(e) => setLongitude(e.target.value)}
                    className="w-full text-xs font-mono font-bold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => alert('Titik GPS otomatis terdeteksi via Maps Telkom Terban.')}
                className="w-full py-2 bg-teal-50 hover:bg-teal-100/70 border border-teal-200 text-[#00695C] rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Navigation className="w-3.5 h-3.5" /> Deteksi Titik Otomatis (Maps) 📍
              </button>

              {/* Pilihan Radius Geofence */}
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-2">
                  Pilihan Radius Geofence Khusus PT Telkom:
                </label>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setRadiusMeters(50)}
                    className={`p-2.5 rounded-2xl border text-center font-bold transition cursor-pointer ${
                      radiusMeters === 50
                        ? 'bg-teal-50 border-[#00897B] text-[#00695C] ring-2 ring-teal-600/20'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    ● 50 Meter
                    <span className="text-[9px] text-slate-400 block font-normal">(Gedung & Lobi)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRadiusMeters(100)}
                    className={`p-2.5 rounded-2xl border text-center font-bold transition cursor-pointer ${
                      radiusMeters === 100
                        ? 'bg-teal-50 border-[#00897B] text-[#00695C] ring-2 ring-teal-600/20'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    100 Meter
                    <span className="text-[9px] text-slate-400 block font-normal">(Termasuk Parkir)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRadiusMeters(30)}
                    className={`p-2.5 rounded-2xl border text-center font-bold transition cursor-pointer ${
                      radiusMeters === 30
                        ? 'bg-teal-50 border-[#00897B] text-[#00695C] ring-2 ring-teal-600/20'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    30 Meter
                    <span className="text-[9px] text-slate-400 block font-normal">(Strict Room)</span>
                  </button>
                </div>
              </div>

              {/* Checkbox Security */}
              <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                <input
                  type="checkbox"
                  id="selfieCheck"
                  checked={requireSelfie}
                  onChange={(e) => setRequireSelfie(e.target.checked)}
                  className="w-4 h-4 text-teal-700 rounded border-slate-300 focus:ring-teal-600 accent-[#00695C] cursor-pointer"
                />
                <label htmlFor="selfieCheck" className="text-xs font-semibold text-slate-700 cursor-pointer">
                  Wajib Foto Selfie Kamera Depan & Blokir Mock GPS di Lokasi PT Telkom
                </label>
              </div>
            </div>
          </div>

          {/* Right Column: Simulasi Geofence & Siswa Terikat matching Page 41 */}
          <div className="space-y-6">
            {/* Simulasi Geofence Radar Box */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Simulasi Geofence PT Telkom Terban
                  </h3>
                  <p className="text-[10px] text-slate-400 font-mono">
                    Koordinat: {latitude}, {longitude} • Radius {radiusMeters}m
                  </p>
                </div>
              </div>

              {/* Map Canvas Graphic */}
              <div className="w-full h-56 bg-[#042F2C] rounded-2xl relative flex items-center justify-center overflow-hidden border border-teal-900">
                <div className="absolute top-3 right-3 text-[10px] text-teal-300 font-mono">
                  Jl. Terban No. 34
                </div>

                {/* Radar concentric rings */}
                <div className="w-44 h-44 rounded-full border border-teal-500/30 flex items-center justify-center">
                  <div className="w-28 h-28 rounded-full border border-teal-400/50 bg-teal-800/20 flex items-center justify-center">
                    <span className="text-[9px] text-teal-200 font-bold bg-teal-950/70 px-2 py-0.5 rounded-full">
                      Zona Sah {radiusMeters}m
                    </span>
                  </div>
                </div>

                {/* Pin Student Position */}
                <div className="absolute top-1/2 left-1/2 -translate-x-3 -translate-y-8 flex items-center gap-1.5">
                  <div className="w-6 h-6 rounded-full bg-[#10B981] border-2 border-white flex items-center justify-center text-white text-[10px] font-black shadow-md">
                    <MapPin className="w-3.5 h-3.5" />
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-black/70 text-[9px] font-bold text-emerald-300 backdrop-blur-xs">
                    Radius Sah Presensi Aktif (50m ✓)
                  </span>
                </div>

                <div className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/60 text-[10px] text-teal-300 font-bold backdrop-blur-xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  Akurasi Satelit GPS Terverifikasi: 3.2m (Toleransi Sangat Baik)
                </div>
              </div>
            </div>

            {/* Siswa Terikat Jadwal DUDI */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Siswa Terikat Jadwal Presensi
                  </h3>
                  <p className="text-[10px] text-slate-500">
                    Siswa aktif yang ditempatkan pada mitra industri terpilih.
                  </p>
                </div>
              </div>

              <div className="py-8 text-center text-slate-400 bg-slate-50/60 rounded-2xl border border-dashed border-slate-200">
                <Users className="w-7 h-7 text-slate-300 mx-auto mb-1.5" />
                <p className="text-xs font-bold text-slate-700">Belum ada siswa terhubung jadwal ini.</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Lakukan penempatan siswa di menu &ldquo;Penempatan PKL&rdquo; untuk menghubungkan presensi.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Strip: Status Jadwal Perusahaan Lainnya matching Page 41 */}
        <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-xs space-y-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            STATUS JADWAL PERUSAHAAN MITRA LAINNYA (DUDI REKANAN):
          </span>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="px-3 py-1 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl font-bold">
              ● PT Telkom (08:00 - 17:00 • 50m) [Aktif]
            </span>
            <span className="px-3 py-1 bg-slate-50 border border-slate-200 text-slate-600 rounded-xl">
              CV Kreasi Digital (08:30 - 17:30 • 35m) ⚙
            </span>
            <span className="px-3 py-1 bg-slate-50 border border-slate-200 text-slate-600 rounded-xl">
              CV Solusi Info (08:00 - 16:30 • 40m)
            </span>
            <span className="px-3 py-1 bg-slate-50 border border-slate-200 text-slate-600 rounded-xl">
              PT Inovasi (08:00 - 17:00 • 50m)
            </span>
            <span className="px-3 py-1 bg-teal-50 border border-teal-200 text-[#00695C] rounded-xl font-bold cursor-pointer">
              +20 Mitra Lainnya &rarr;
            </span>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
