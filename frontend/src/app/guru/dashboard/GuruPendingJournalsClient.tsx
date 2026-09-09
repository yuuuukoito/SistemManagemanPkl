'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { JournalDetailModal } from '@/components/JournalDetailModal';
import { Eye } from 'lucide-react';

interface GuruPendingJournalsClientProps {
  pendingJournals: any[];
}

export const GuruPendingJournalsClient: React.FC<GuruPendingJournalsClientProps> = ({ pendingJournals: initialJournals }) => {
  const [journals, setJournals] = useState<any[]>(initialJournals || []);
  const [selectedJournalId, setSelectedJournalId] = useState<number | null>(null);

  return (
    <>
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-slate-800">Jurnal Siswa Menunggu Verifikasi (Klik untuk Detail)</h2>
          <Link href="/guru/review-jurnal" className="text-xs font-bold text-indigo-600 hover:text-indigo-700">
            Review Semua ({journals.length}) &rarr;
          </Link>
        </div>

        <div className="space-y-3">
          {journals.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              Tidak ada jurnal yang menunggu review saat ini.
            </p>
          ) : (
            journals.map((j: any) => (
              <div
                key={j.id}
                onClick={() => setSelectedJournalId(j.id)}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 hover:border-indigo-300 hover:bg-indigo-50/30 transition cursor-pointer group flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-slate-800 group-hover:text-indigo-600 transition">
                      {j.student?.user?.name || 'Siswa'}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      (j.teacherStatus || j.status) === 'DISETUJUI' ? 'bg-emerald-100 text-emerald-800' :
                      (j.teacherStatus || j.status) === 'PERLU_REVISI' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      Guru: {j.teacherStatus || j.status}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 font-medium mt-0.5">{j.activityTitle}</div>
                  <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-2">
                    <span>{new Date(j.date).toLocaleDateString('id-ID', { dateStyle: 'medium' })}</span>
                    {j.comments && j.comments.length > 0 && (
                      <span className="text-indigo-600 font-bold bg-indigo-50 px-1.5 py-0.5 rounded">
                        {j.comments.length} Catatan
                      </span>
                    )}
                  </div>
                </div>

                <Link
                  href={`/guru/review-jurnal/${j.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                  }}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition shrink-0 flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" /> Review
                </Link>
              </div>
            ))
          )}
        </div>
      </div>

      {selectedJournalId && (
        <JournalDetailModal
          journalId={selectedJournalId}
          onClose={() => setSelectedJournalId(null)}
          onStatusUpdated={() => {
            setJournals((prev) => prev.filter((item) => item.id !== selectedJournalId));
          }}
        />
      )}
    </>
  );
};
