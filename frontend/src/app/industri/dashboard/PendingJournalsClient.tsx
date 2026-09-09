'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { JournalDetailModal } from '@/components/JournalDetailModal';
import { Eye } from 'lucide-react';

interface PendingJournalsClientProps {
  journals: any[];
}

export const PendingJournalsClient: React.FC<PendingJournalsClientProps> = ({ journals: initialJournals }) => {
  const [journals, setJournals] = useState<any[]>(initialJournals || []);
  const [selectedJournalId, setSelectedJournalId] = useState<number | null>(null);

  return (
    <>
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-slate-800">Jurnal Terbaru Siswa (Klik untuk Detail & Validasi)</h2>
          <Link href="/industri/jurnal" className="text-xs font-bold text-indigo-600 hover:text-indigo-700">
            Lihat Semua ({journals.length}) &rarr;
          </Link>
        </div>

        <div className="space-y-3">
          {journals.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">Tidak ada jurnal yang menunggu review.</p>
          ) : (
            journals.map((j: any) => (
              <div
                key={j.id}
                onClick={() => setSelectedJournalId(j.id)}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 hover:border-indigo-300 hover:bg-indigo-50/30 transition cursor-pointer group flex items-center justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-slate-800 group-hover:text-indigo-600 transition">
                      {j.student?.user?.name}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      (j.mentorStatus || j.status) === 'DISETUJUI' ? 'bg-emerald-100 text-emerald-800' :
                      (j.mentorStatus || j.status) === 'PERLU_REVISI' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      Mentor: {j.mentorStatus || j.status}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(j.date).toLocaleDateString('id-ID', { dateStyle: 'medium' })}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-medium mt-1 line-clamp-1">{j.activityTitle}</p>
                </div>

                <button
                  type="button"
                  className="px-3 py-1.5 bg-indigo-50 group-hover:bg-indigo-600 group-hover:text-white text-indigo-700 rounded-lg text-xs font-bold transition flex items-center gap-1 shrink-0"
                >
                  <Eye className="w-3.5 h-3.5" /> Detail & Review
                </button>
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
            // Remove or refresh status
            setJournals((prev) => prev.filter((item) => item.id !== selectedJournalId));
          }}
        />
      )}
    </>
  );
};
