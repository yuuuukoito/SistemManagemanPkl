'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { JournalDetailModal } from '@/components/JournalDetailModal';
import { Eye } from 'lucide-react';

interface SiswaRecentJournalsClientProps {
  journals: any[];
}

export const SiswaRecentJournalsClient: React.FC<SiswaRecentJournalsClientProps> = ({ journals }) => {
  const [selectedJournalId, setSelectedJournalId] = useState<number | null>(null);

  return (
    <>
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-slate-800">Riwayat Jurnal Harian Anda (Klik untuk Detail)</h2>
          <Link href="/siswa/jurnal" className="text-xs font-bold text-indigo-600 hover:text-indigo-700">
            Lihat Semua &rarr;
          </Link>
        </div>

        <div className="space-y-3">
          {journals && journals.length > 0 ? (
            journals.map((j: any) => (
              <div
                key={j.id}
                onClick={() => setSelectedJournalId(j.id)}
                className="p-4 rounded-xl bg-slate-50 border border-slate-100 hover:border-indigo-300 hover:bg-indigo-50/30 transition cursor-pointer group flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-800 group-hover:text-indigo-600 transition">
                      {j.activityTitle}
                    </span>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                      (j.teacherStatus || j.status) === 'DISETUJUI' ? 'bg-emerald-100 text-emerald-800' :
                      (j.teacherStatus || j.status) === 'PERLU_REVISI' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      Guru: {j.teacherStatus || j.status}
                    </span>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                      (j.mentorStatus || j.status) === 'DISETUJUI' ? 'bg-emerald-100 text-emerald-800' :
                      (j.mentorStatus || j.status) === 'PERLU_REVISI' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      Mentor: {j.mentorStatus || j.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{j.activityDesc}</p>
                  <p className="text-[10px] text-slate-400 mt-1">
                    {new Date(j.date).toLocaleDateString('id-ID', { dateStyle: 'full' })}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                  {j.comments && j.comments.length > 0 && (
                    <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg">
                      {j.comments.length} Catatan Pembimbing
                    </span>
                  )}
                  <button
                    type="button"
                    className="px-3 py-1.5 bg-indigo-50 group-hover:bg-indigo-600 group-hover:text-white text-indigo-700 rounded-lg text-xs font-bold transition flex items-center gap-1 shrink-0"
                  >
                    <Eye className="w-3.5 h-3.5" /> Detail
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-400 py-4 text-center">Belum ada jurnal yang diunggah.</p>
          )}
        </div>
      </div>

      {selectedJournalId && (
        <JournalDetailModal
          journalId={selectedJournalId}
          onClose={() => setSelectedJournalId(null)}
        />
      )}
    </>
  );
};
