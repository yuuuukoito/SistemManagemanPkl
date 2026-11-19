'use client';

import React, { useState } from 'react';
import { api } from '@/lib/api';
import { useToast } from '@/lib/toastContext';
import { Clock } from 'lucide-react';

interface ScheduleFormClientProps {
  initialSchedule: any;
}

export const ScheduleFormClient: React.FC<ScheduleFormClientProps> = ({ initialSchedule }) => {
  const { showToast } = useToast();
  const [schedule, setSchedule] = useState<any>(
    initialSchedule || { checkInTime: '08:00', lateTolerance: '08:15', checkOutTime: '16:00', companyName: '' }
  );
  const [savingSchedule, setSavingSchedule] = useState(false);
  const [scheduleMsg, setScheduleMsg] = useState('');

  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schedule?.companyId) {
      showToast('error', 'Informasi profil perusahaan tidak ditemukan.', 4000);
      return;
    }
    setSavingSchedule(true);
    setScheduleMsg('');

    const res = await api.put(`/companies/${schedule.companyId}`, {
      checkInTime: schedule.checkInTime,
      lateTolerance: schedule.lateTolerance,
      checkOutTime: schedule.checkOutTime,
    });

    if (res.success) {
      showToast('success', 'Jadwal presensi perusahaan berhasil diperbarui!', 3500);
      setScheduleMsg('Jadwal presensi perusahaan berhasil diperbarui!');
    } else {
      showToast('error', res.message || 'Gagal menyimpan jadwal.', 4000);
      setScheduleMsg(res.message || 'Gagal menyimpan jadwal.');
    }
    setSavingSchedule(false);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-indigo-600" />
          <h2 className="text-sm font-bold text-slate-800">
            Pengaturan Jam Kerja Presensi Siswa ({schedule?.companyName || 'Perusahaan DUDI'})
          </h2>
        </div>
        <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full font-bold">
          Custom DUDI Schedule
        </span>
      </div>

      {scheduleMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl font-medium">
          {scheduleMsg}
        </div>
      )}

      <form onSubmit={handleSaveSchedule} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Jam Masuk Standar</label>
          <input
            type="time"
            value={schedule.checkInTime || '08:00'}
            onChange={(e) => setSchedule({ ...schedule, checkInTime: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:border-indigo-500 font-bold text-slate-800"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-amber-700 mb-1">Batas Toleransi Late</label>
          <input
            type="time"
            value={schedule.lateTolerance || '08:15'}
            onChange={(e) => setSchedule({ ...schedule, lateTolerance: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-amber-300 rounded-xl bg-amber-50/50 focus:bg-white focus:outline-none focus:border-amber-500 font-bold text-amber-900"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Jam Pulang Standar</label>
          <input
            type="time"
            value={schedule.checkOutTime || '16:00'}
            onChange={(e) => setSchedule({ ...schedule, checkOutTime: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:border-indigo-500 font-bold text-slate-800"
          />
        </div>
        <button
          type="submit"
          disabled={savingSchedule}
          className="py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
        >
          {savingSchedule ? 'Menyimpan...' : 'Simpan Jam Kerja'}
        </button>
      </form>
    </div>
  );
};
