'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api } from '@/lib/api';
import { CreditCard, Printer, User, Building2, QrCode, Shield, Sparkles, Loader2 } from 'lucide-react';

export default function KartuPesertaPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/stats').then((res) => {
      if (res?.success) {
        setData(res.data);
      }
    }).catch((err) => {
      console.error('Failed to fetch stats:', err);
    }).finally(() => {
      setLoading(false);
    });
  }, []);

  const placement = data?.placement;

  return (
    <DashboardLayout allowedRoles={['STUDENT']}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Kartu Tanda Peserta PKL Digital</h1>
            <p className="text-xs text-slate-500 mt-1">
              Kartu identitas resmi peserta Praktik Kerja Lapangan untuk keperluan verifikasi di industri.
            </p>
          </div>
          <button
            onClick={() => window.print()}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Cetak Kartu ID
          </button>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl p-12 text-center text-slate-400 border border-slate-200">
            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-500" />
            Membuat Kartu Tanda Peserta PKL...
          </div>
        ) : !placement ? (
          <div className="bg-white rounded-2xl p-12 text-center text-slate-400 border border-slate-200">
            Anda belum memiliki data penempatan PKL aktif.
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-6">
            {/* ID Card Box */}
            <div className="w-full max-w-sm bg-gradient-to-b from-indigo-950 via-slate-900 to-indigo-950 rounded-3xl p-6 text-white shadow-2xl border-2 border-indigo-500/40 relative overflow-hidden print:shadow-none print:border-black">
              {/* Background Glow */}
              <div className="absolute top-0 right-0 -mr-12 -mt-12 w-48 h-48 bg-indigo-600/30 rounded-full blur-2xl pointer-events-none"></div>

              {/* Card Header */}
              <div className="text-center border-b border-indigo-800/60 pb-4 relative z-10">
                <div className="flex items-center justify-center gap-1.5 text-[10px] font-bold text-indigo-300 uppercase tracking-widest mb-1">
                  <Shield className="w-3.5 h-3.5" /> SMK REKAYASA PERANGKAT LUNAK
                </div>
                <h2 className="text-base font-black uppercase tracking-tight text-white">
                  KARTU TANDA PESERTA PKL
                </h2>
                <p className="text-[10px] text-slate-400 font-medium">{placement.period.name}</p>
              </div>

              {/* Card Body */}
              <div className="my-6 text-center relative z-10 space-y-3">
                <div className="w-24 h-24 mx-auto rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-500 p-1 shadow-lg shadow-indigo-500/20">
                  <div className="w-full h-full bg-slate-900 rounded-[14px] flex items-center justify-center font-black text-3xl text-indigo-300 border border-indigo-400/30">
                    {placement.student.user.name.charAt(0)}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-black text-white tracking-tight">{placement.student.user.name}</h3>
                  <p className="text-xs font-mono font-bold text-indigo-300">
                    NIS: {placement.student.nis} • {placement.student.className}
                  </p>
                  <p className="text-[11px] text-slate-400 font-medium mt-0.5">{placement.student.major}</p>
                </div>
              </div>

              {/* Placement Details */}
              <div className="bg-slate-950/80 border border-indigo-900/60 rounded-2xl p-4 text-xs space-y-2 relative z-10">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Instansi / DUDI</span>
                  <b className="text-white text-right truncate max-w-[180px]">{placement.company.name}</b>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Divisi</span>
                  <b className="text-indigo-300">{placement.division || 'Software Development'}</b>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Guru Pembimbing</span>
                  <span className="text-slate-300">{placement.teacher?.user?.name || '-'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Mentor Industri</span>
                  <span className="text-slate-300">{placement.companySupervisor?.user?.name || '-'}</span>
                </div>
              </div>

              {/* Card Footer / QR Seal */}
              <div className="mt-5 pt-3 border-t border-indigo-800/60 flex items-center justify-between text-[10px] text-slate-400 relative z-10">
                <div>
                  <p className="font-bold text-slate-300">STATUS: TERVERIFIKASI</p>
                  <p className="text-[9px]">Berlaku selama periode PKL</p>
                </div>
                <div className="w-8 h-8 bg-white p-1 rounded-lg text-slate-900 flex items-center justify-center">
                  <QrCode className="w-6 h-6" />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
