'use client';

import React, { useState } from 'react';
import { Upload, Download, FileSpreadsheet, X, CheckCircle2, AlertCircle, Loader2, Table } from 'lucide-react';

interface CsvImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  entityName: string;
  fields: { key: string; label: string; required?: boolean }[];
  sampleData: Record<string, string>[];
  onImport: (items: any[]) => Promise<{ success: boolean; message?: string; data?: any }>;
  onSuccess: () => void;
}

export const CsvImportModal: React.FC<CsvImportModalProps> = ({
  isOpen,
  onClose,
  title,
  entityName,
  fields,
  sampleData,
  onImport,
  onSuccess,
}) => {
  const [parsedData, setParsedData] = useState<any[]>([]);
  const [fileName, setFileName] = useState<string>('');
  const [rawText, setRawText] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message?: string; data?: any } | null>(null);

  if (!isOpen) return null;

  const handleDownloadTemplate = () => {
    const headers = fields.map((f) => f.key).join(',');
    const rows = sampleData.map((row) => fields.map((f) => `"${row[f.key] || ''}"`).join(','));
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `template_import_${entityName.toLowerCase().replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const parseCsvText = (text: string) => {
    const lines = text.split(/\r?\n/).filter((line) => line.trim().length > 0);
    if (lines.length <= 1) {
      setParsedData([]);
      return;
    }

    const headerLine = lines[0];
    const headers = headerLine.split(/[,;\t]/).map((h) => h.replace(/^["']|["']$/g, '').trim().toLowerCase());

    const items: any[] = [];
    for (let i = 1; i < lines.length; i++) {
      const currentLine = lines[i];
      const values = currentLine.match(/(".*?"|[^",;\t]+)(?=\s*[,;\t]|\s*$)/g) || currentLine.split(/[,;\t]/);
      const cleanedValues = values.map((v) => v.replace(/^["']|["']$/g, '').trim());

      const item: Record<string, any> = {};
      fields.forEach((field) => {
        const keyLower = field.key.toLowerCase();
        const headerIndex = headers.findIndex((h) => h === keyLower || h.includes(keyLower));
        if (headerIndex !== -1 && cleanedValues[headerIndex] !== undefined) {
          item[field.key] = cleanedValues[headerIndex];
        } else {
          item[field.key] = '';
        }
      });

      if (Object.values(item).every((v) => !v)) {
        fields.forEach((field, index) => {
          if (cleanedValues[index] !== undefined) {
            item[field.key] = cleanedValues[index];
          }
        });
      }

      items.push(item);
    }

    setParsedData(items);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      setRawText(text);
      parseCsvText(text);
    };
    reader.readAsText(file);
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    setRawText(text);
    parseCsvText(text);
  };

  const handleSubmitImport = async () => {
    if (parsedData.length === 0) return;
    setLoading(true);
    setResult(null);

    const res = await onImport(parsedData);
    setLoading(false);
    setResult(res);

    if (res.success) {
      setTimeout(() => {
        onSuccess();
      }, 1500);
    }
  };

  const handleReset = () => {
    setParsedData([]);
    setFileName('');
    setRawText('');
    setResult(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-indigo-50 text-indigo-600">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-800">{title}</h2>
              <p className="text-xs text-slate-500">
                Upload file `.csv` atau tempelkan data teks CSV untuk menambahkan {entityName} secara massal.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-200/50 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Top Actions: Template Download & Upload */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Step 1: Download Template */}
            <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-900 uppercase tracking-wider">
                  Langkah 1: Unduh Format
                </span>
                <button
                  onClick={handleDownloadTemplate}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Template CSV
                </button>
              </div>
              <p className="text-xs text-indigo-700 leading-relaxed">
                Unduh file template CSV yang disesuaikan untuk Excel agar format kolom tidak tertukar.
              </p>
            </div>

            {/* Step 2: Upload CSV */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Langkah 2: Upload File CSV
                </span>
                {fileName && (
                  <button
                    onClick={handleReset}
                    className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                  >
                    Reset File
                  </button>
                )}
              </div>
              <label className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-dashed border-slate-300 hover:border-indigo-400 rounded-xl text-xs font-bold text-slate-700 transition cursor-pointer shadow-sm">
                <Upload className="w-4 h-4 text-indigo-600" />
                <span>{fileName || 'Pilih File .CSV dari Komputer'}</span>
                <input type="file" accept=".csv, .txt" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
          </div>

          {/* Paste CSV Raw Text Option */}
          {!fileName && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Atau Tempelkan (Paste) Teks CSV Langsung:
              </label>
              <textarea
                rows={3}
                value={rawText}
                onChange={handleTextChange}
                placeholder={`Contoh:\n${fields.map((f) => f.key).join(',')}\n${fields.map((f) => sampleData[0]?.[f.key] || 'sample').join(',')}`}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-mono text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition"
              />
            </div>
          )}

          {/* Result Alert message */}
          {result && (
            <div
              className={`p-4 rounded-2xl border text-xs leading-relaxed space-y-1 ${
                result.success
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm">
                {result.success ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <AlertCircle className="w-5 h-5 text-rose-600" />}
                {result.message}
              </div>
              {result.data?.errors && result.data.errors.length > 0 && (
                <div className="mt-2 max-h-32 overflow-y-auto p-2.5 bg-white/80 rounded-xl font-mono text-[11px] space-y-1 text-slate-600">
                  {result.data.errors.map((err: string, idx: number) => (
                    <div key={idx}>• {err}</div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Preview Parsed Table */}
          {parsedData.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Table className="w-4 h-4 text-indigo-600" />
                  Pratinjau Data ({parsedData.length} Baris Siap Di-Import)
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-700">
                  Format Valid
                </span>
              </div>

              <div className="border border-slate-200 rounded-2xl overflow-hidden max-h-60 overflow-y-auto shadow-inner">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-slate-100 sticky top-0 text-slate-700 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="p-3 w-10 text-center">#</th>
                      {fields.map((f) => (
                        <th key={f.key} className="p-3">
                          {f.label} {f.required && <span className="text-rose-500">*</span>}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white font-medium text-slate-700">
                    {parsedData.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="p-3 text-center text-slate-400 font-bold">{idx + 1}</td>
                        {fields.map((f) => (
                          <td key={f.key} className="p-3 truncate max-w-[180px]">
                            {row[f.key] || <span className="text-slate-300 italic">-</span>}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 rounded-xl text-xs font-bold transition cursor-pointer"
          >
            Batal
          </button>
          <button
            onClick={handleSubmitImport}
            disabled={loading || parsedData.length === 0}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-md shadow-indigo-200 disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Memproses Import...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" /> Proses Import ({parsedData.length} Data)
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
