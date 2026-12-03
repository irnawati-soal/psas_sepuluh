import React from 'react';
import {
  RotateCcw,
  History,
  CloudCheck,
  CloudUpload,
  AlertCircle,
  FileDown,
  Lock,
} from 'lucide-react';
import { MATH_QUESTIONS, TOPICS } from '../data/questions';
import { downloadResultPdf } from '../utils/pdfReport';

interface ResultViewProps {
  studentName: string;
  studentClass: string;
  answers: number[];
  durationSeconds: number;
  submissionId: string | null;
  isSignedIn: boolean;
  saving: boolean;
  saveError: string | null;
  onSaveToFirebase: () => Promise<void>;
  onRetake: () => void;
  onViewHistory: () => void;
}

export const ResultView: React.FC<ResultViewProps> = ({
  studentName,
  studentClass,
  answers,
  durationSeconds,
  submissionId,
  isSignedIn,
  saving,
  saveError,
  onSaveToFirebase,
  onRetake,
  onViewHistory,
}) => {
  const countByTopic = (topicId: string) =>
    MATH_QUESTIONS.filter(
      (q) => q.topic === topicId && answers[q.id - 1] === q.correctIndex
    ).length;

  const scoreEksponen = countByTopic('eksponen');
  const scoreBentukAkar = countByTopic('bentukAkar');
  const scoreSpldv = countByTopic('spldv');
  const scoreSpltv = countByTopic('spltv');
  const correctCount = scoreEksponen + scoreBentukAkar + scoreSpldv + scoreSpltv;
  const score = correctCount * 5;

  const topicBreakdown = TOPICS.map((t) => {
    const qs = MATH_QUESTIONS.filter((q) => q.topic === t.id);
    const correct = qs.filter((q) => answers[q.id - 1] === q.correctIndex).length;
    return { ...t, correct, total: qs.length };
  });

  const formatDuration = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m} menit ${s} detik`;
  };

  const getPredicate = (val: number) => {
    if (val >= 90) return 'Sangat Baik';
    if (val >= 75) return 'Baik (Tuntas)';
    if (val >= 60) return 'Cukup';
    return 'Perlu Pendalaman';
  };

  const handleDownloadPdf = () => {
    downloadResultPdf({
      studentName,
      studentClass,
      score,
      correctCount,
      totalQuestions: MATH_QUESTIONS.length,
      scoreEksponen,
      scoreBentukAkar,
      scoreSpldv,
      scoreSpltv,
      durationSeconds,
      submittedAtDate: new Date(),
      submissionId,
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 lg:py-12">
      {/* Laporan Hasil Evaluasi (Tanpa Kunci Jawaban) */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 pb-6 border-b border-slate-100">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
              <span>Laporan Hasil Evaluasi Matematika</span>
              <span aria-hidden="true">·</span>
              <span>{studentName}</span>
              <span aria-hidden="true">·</span>
              <span>Kelas {studentClass}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Nilai Akhir: <span className="font-mono-num text-blue-700">{score}</span> / 100
            </h1>
            <p className="text-sm text-slate-600 mt-1.5">
              Predikat: <strong className="text-slate-900">{getPredicate(score)}</strong> ·{' '}
              <span className="font-mono-num">{correctCount}</span> dari 20 soal benar · Durasi{' '}
              {formatDuration(durationSeconds)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
            >
              <FileDown className="w-4 h-4" />
              Unduh Hasil (PDF)
            </button>
            <button
              type="button"
              onClick={onViewHistory}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <History className="w-4 h-4" />
              Riwayat Nilai
            </button>
            <button
              type="button"
              onClick={onRetake}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Kerjakan Ulang
            </button>
          </div>
        </div>

        {/* Rincian Per Materi */}
        <div className="pt-6">
          <h2 className="text-sm font-semibold text-slate-900 mb-4">
            Rincian Capaian per Materi
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {topicBreakdown.map((item) => {
              const pct = Math.round((item.correct / item.total) * 100);
              return (
                <div
                  key={item.id}
                  className="bg-slate-50/80 border border-slate-200/80 rounded-lg p-4"
                >
                  <div className="flex items-baseline justify-between gap-2 mb-2">
                    <span className="text-xs font-semibold text-slate-800">
                      {item.shortLabel}
                    </span>
                    <span className="text-xs font-mono-num text-slate-600">
                      {item.correct}/{item.total} benar
                    </span>
                  </div>
                  <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        pct >= 80
                          ? 'bg-emerald-600'
                          : pct >= 60
                            ? 'bg-blue-600'
                            : 'bg-amber-600'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Catatan Kerahasiaan Soal */}
        <div className="mt-6 pt-5 border-t border-slate-100 flex items-start gap-2.5 text-xs text-slate-500">
          <Lock className="w-4 h-4 shrink-0 mt-0.5 text-slate-400" />
          <span>
            Untuk menjaga kerahasiaan evaluasi, detail soal dan kunci jawaban tidak ditampilkan setelah pengumpulan. Gunakan tombol <strong className="text-slate-700">Unduh Hasil (PDF)</strong> untuk menyimpan bukti nilai Anda.
          </span>
        </div>

        {/* Status Penyimpanan Firebase */}
        {submissionId ? (
          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-emerald-700">
            <CloudCheck className="w-4 h-4 shrink-0" />
            <span>
              Tersimpan otomatis ke Firebase Firestore (ID:{' '}
              <span className="font-mono-num">{submissionId}</span>)
            </span>
          </div>
        ) : (
          <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-start gap-2 text-xs text-amber-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
              <span>
                {saveError
                  ? saveError
                  : 'Nilai ini belum tersimpan ke Firebase Firestore karena Anda belum masuk dengan akun Google.'}
              </span>
            </div>
            <button
              type="button"
              onClick={onSaveToFirebase}
              disabled={saving}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <CloudUpload className="w-3.5 h-3.5" />
              {saving
                ? 'Menyimpan...'
                : isSignedIn
                  ? 'Simpan Nilai ke Firebase'
                  : 'Masuk Google & Simpan Nilai'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
