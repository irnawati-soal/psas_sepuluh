import React, { useEffect, useMemo, useState } from 'react';
import { type User } from 'firebase/auth';
import { Download, Trash2, Search, AlertCircle, LogIn, FileDown } from 'lucide-react';
import {
  ADMIN_EMAIL,
  formatUserFriendlyError,
  removeSubmission,
  subscribeAllSubmissions,
  subscribeMySubmissions,
  type QuizSubmissionRecord,
} from '../firebase';
import { downloadResultPdf } from '../utils/pdfReport';

interface HistoryViewProps {
  user: User | null;
  mode: 'student' | 'admin';
  onRequestSignIn: () => Promise<void>;
  onStartNewQuiz: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  user,
  mode,
  onRequestSignIn,
  onStartNewQuiz,
}) => {
  const [records, setRecords] = useState<QuizSubmissionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [classFilter, setClassFilter] = useState('ALL');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const isAdminUser = Boolean(user?.emailVerified && user.email === ADMIN_EMAIL);

  useEffect(() => {
    if (!user) {
      setRecords([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    if (mode === 'admin' && isAdminUser) {
      const unsub = subscribeAllSubmissions(
        (items) => {
          setRecords(items);
          setLoading(false);
        },
        (err) => {
          setErrorMsg(formatUserFriendlyError(err));
          setLoading(false);
        }
      );
      return () => unsub();
    }

    const unsub = subscribeMySubmissions(
      user.uid,
      (items) => {
        setRecords(items);
        setLoading(false);
      },
      (err) => {
        setErrorMsg(formatUserFriendlyError(err));
        setLoading(false);
      }
    );
    return () => unsub();
  }, [user, mode, isAdminUser]);

  const classOptions = useMemo(() => {
    const set = new Set<string>();
    records.forEach((r) => set.add(r.studentClass));
    return Array.from(set).sort();
  }, [records]);

  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      const matchesClass = classFilter === 'ALL' || r.studentClass === classFilter;
      const matchesSearch =
        !searchTerm.trim() ||
        r.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.studentClass.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesClass && matchesSearch;
    });
  }, [records, classFilter, searchTerm]);

  const summaryStats = useMemo(() => {
    if (filteredRecords.length === 0) {
      return { count: 0, avg: 0, highest: 0 };
    }
    const total = filteredRecords.reduce((sum, r) => sum + r.score, 0);
    const highest = Math.max(...filteredRecords.map((r) => r.score));
    return {
      count: filteredRecords.length,
      avg: Math.round((total / filteredRecords.length) * 10) / 10,
      highest,
    };
  }, [filteredRecords]);

  const formatTimestamp = (ts: QuizSubmissionRecord['submittedAt']) => {
    if (!ts || typeof ts.toDate !== 'function') return 'Baru saja';
    return new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(ts.toDate());
  };

  const handleExportCsv = () => {
    const headers = [
      'Nama Siswa',
      'Kelas',
      'Skor Total',
      'Benar (dari 20)',
      'Berpangkat (5)',
      'Bentuk Akar (5)',
      'SPLDV (5)',
      'SPLTV (5)',
      'Durasi (detik)',
      'Waktu Pengumpulan',
    ];
    const rows = filteredRecords.map((r) => [
      `"${r.studentName.replace(/"/g, '""')}"`,
      `"${r.studentClass.replace(/"/g, '""')}"`,
      r.score,
      r.correctCount,
      r.scoreEksponen,
      r.scoreBentukAkar,
      r.scoreSpldv,
      r.scoreSpltv,
      r.durationSeconds,
      `"${formatTimestamp(r.submittedAt)}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `rekap-nilai-matematika-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDelete = async (id: string) => {
    try {
      await removeSubmission(id);
      setConfirmDeleteId(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menghapus data.');
    }
  };

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
          <h1 className="text-xl font-semibold text-slate-900 mb-2">
            Masuk untuk Melihat Riwayat Nilai
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            Riwayat pengerjaan kuis tersimpan secara aman di akun Google Anda pada Firebase Firestore.
          </p>
          <button
            type="button"
            onClick={onRequestSignIn}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
          >
            <LogIn className="w-4 h-4" />
            Masuk dengan Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-medium text-blue-700 mb-1">
            {mode === 'admin' && isAdminUser ? 'Panel Guru · Sinkronisasi Real-Time' : 'Arsip Siswa · Firebase Firestore'}
          </p>
          <h1 className="text-2xl font-bold text-slate-900">
            {mode === 'admin' && isAdminUser ? 'Rekap Nilai Seluruh Siswa' : 'Riwayat Nilai Saya'}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {filteredRecords.length > 0 && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              Unduh CSV
            </button>
          )}
          <button
            type="button"
            onClick={onStartNewQuiz}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
          >
            Kerjakan Kuis Baru
          </button>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-xs text-slate-500">Total Pengerjaan</span>
          <p className="text-2xl font-bold font-mono-num text-slate-900 mt-1">{summaryStats.count}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-xs text-slate-500">Rata-Rata Skor</span>
          <p className="text-2xl font-bold font-mono-num text-blue-700 mt-1">{summaryStats.avg}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-xs text-slate-500">Skor Tertinggi</span>
          <p className="text-2xl font-bold font-mono-num text-emerald-700 mt-1">{summaryStats.highest}</p>
        </div>
      </div>

      {/* Filter Bar for Admin */}
      {mode === 'admin' && isAdminUser && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari nama siswa atau kelas..."
              className="w-full h-10 pl-9 pr-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
            />
          </div>
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            aria-label="Filter berdasarkan kelas"
            className="h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
          >
            <option value="ALL">Semua Kelas</option>
            {classOptions.map((c) => (
              <option key={c} value={c}>
                Kelas {c}
              </option>
            ))}
          </select>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Memuat data nilai dari Firebase Firestore...
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Belum ada riwayat pengerjaan kuis yang tercatat.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Nama Siswa</th>
                  <th className="py-3 px-4">Kelas</th>
                  <th className="py-3 px-4 text-right">Nilai</th>
                  <th className="py-3 px-4 text-right">Pangkat</th>
                  <th className="py-3 px-4 text-right">Akar</th>
                  <th className="py-3 px-4 text-right">SPLDV</th>
                  <th className="py-3 px-4 text-right">SPLTV</th>
                  <th className="py-3 px-4">Waktu</th>
                  <th className="py-3 px-4 text-right">Laporan</th>
                  {mode === 'admin' && isAdminUser && <th className="py-3 px-4 text-right">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredRecords.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-medium text-slate-900">{rec.studentName}</td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">{rec.studentClass}</td>
                    <td className="py-3.5 px-4 text-right font-mono-num font-bold text-blue-700">
                      {rec.score}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono-num text-slate-700">
                      {rec.scoreEksponen}/5
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono-num text-slate-700">
                      {rec.scoreBentukAkar}/5
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono-num text-slate-700">
                      {rec.scoreSpldv}/5
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono-num text-slate-700">
                      {rec.scoreSpltv}/5
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500 whitespace-nowrap">
                      {formatTimestamp(rec.submittedAt)}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() =>
                          downloadResultPdf({
                            studentName: rec.studentName,
                            studentClass: rec.studentClass,
                            score: rec.score,
                            correctCount: rec.correctCount,
                            totalQuestions: rec.totalQuestions,
                            scoreEksponen: rec.scoreEksponen,
                            scoreBentukAkar: rec.scoreBentukAkar,
                            scoreSpldv: rec.scoreSpldv,
                            scoreSpltv: rec.scoreSpltv,
                            durationSeconds: rec.durationSeconds,
                            submittedAtDate:
                              rec.submittedAt && typeof rec.submittedAt.toDate === 'function'
                                ? rec.submittedAt.toDate()
                                : new Date(),
                            submissionId: rec.id,
                          })
                        }
                        aria-label={`Unduh PDF hasil ${rec.studentName}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors"
                      >
                        <FileDown className="w-3.5 h-3.5" />
                        PDF
                      </button>
                    </td>
                    {mode === 'admin' && isAdminUser && (
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {confirmDeleteId === rec.id ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleDelete(rec.id)}
                              className="text-xs font-semibold text-rose-700 hover:underline"
                            >
                              Hapus
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-xs text-slate-500 hover:underline"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(rec.id)}
                            aria-label={`Hapus nilai ${rec.studentName}`}
                            className="p-1.5 text-slate-400 hover:text-rose-700 rounded-md transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
