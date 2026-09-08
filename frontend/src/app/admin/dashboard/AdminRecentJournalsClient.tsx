'use client';

import React, { useState } from 'react';
import { JournalDetailModal } from '@/components/JournalDetailModal';
import { Eye } from 'lucide-react';

interface AdminRecentJournalsClientProps {
  journals: any[];
}

export const AdminRecentJournalsClient: React.FC<AdminRecentJournalsClientProps> = ({ journals }) => {
  const [selectedJournalId, setSelectedJournalId] = useState<number | null>(null);

  return (
    <>
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-slate-800">Aktivitas Jurnal Siswa (Klik untuk Detail)</h2>
          <span className="text-xs font-medium text-slate-500">5 Terakhir</span>
        </div>
        <div className="space-y-3">
          {journals && journals.length > 0 ? (
            journals.map((j: any) => (
              <div
                key={j.id}
                onClick={() => setSelectedJournalId(j.id)}
                className="p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-indigo-300 hover:bg-indigo-50/30 transition cursor-pointer group flex items-center justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-800 group-hover:text-indigo-600 transition">
                      {j.student?.user?.name || 'Siswa'}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      j.status === 'DISETUJUI' ? 'bg-emerald-100 text-emerald-800' :
                      j.status === 'PERLU_REVISI' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {j.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-medium mt-1 line-clamp-1">{j.activityTitle}</p>
                  <p className="text-[10px] text-slate-400 mt-1">
                    {new Date(j.date).toLocaleDateString('id-ID', { dateStyle: 'medium' })}
                  </p>
                </div>

                <button
                  type="button"
                  className="px-2.5 py-1.5 bg-indigo-50 group-hover:bg-indigo-600 group-hover:text-white text-indigo-700 rounded-lg text-xs font-bold transition flex items-center gap-1 shrink-0"
                >
                  <Eye className="w-3.5 h-3.5" /> Detail
                </button>
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-400 py-4 text-center">Belum ada jurnal siswa.</p>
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
