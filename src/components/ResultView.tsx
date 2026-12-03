import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  MinusCircle,
  RotateCcw,
  History,
  CloudCheck,
  CloudUpload,
  AlertCircle,
} from 'lucide-react';
import { MATH_QUESTIONS, TOPICS, TOPIC_MAP, type MathTopic } from '../data/questions';
import { MathText } from './MathText';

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

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;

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
  const [filterMode, setFilterMode] = useState<'all' | 'wrong' | MathTopic>('all');

  const correctCount = MATH_QUESTIONS.reduce(
    (sum, q, idx) => sum + (answers[idx] === q.correctIndex ? 1 : 0),
    0
  );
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

  const filteredQuestions = MATH_QUESTIONS.filter((q, idx) => {
    if (filterMode === 'wrong') return answers[idx] !== q.correctIndex;
    if (filterMode === 'all') return true;
    return q.topic === filterMode;
  });

  const getPredicate = (val: number) => {
    if (val >= 90) return 'Sangat Baik';
    if (val >= 75) return 'Baik (Tuntas)';
    if (val >= 60) return 'Cukup';
    return 'Perlu Pendalaman';
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Summary Header Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 mb-8 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 pb-6 border-b border-slate-100">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
              <span>Hasil Evaluasi Matematika</span>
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
              onClick={onRetake}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Kerjakan Ulang
            </button>
            <button
              type="button"
              onClick={onViewHistory}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
            >
              <History className="w-4 h-4" />
              Lihat Riwayat Nilai
            </button>
          </div>
        </div>

        {/* Per-Topic Breakdown */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-6">
          {topicBreakdown.map((item) => {
            const pct = Math.round((item.correct / item.total) * 100);
            return (
              <div key={item.id} className="bg-slate-50/80 border border-slate-200/80 rounded-lg p-4">
                <div className="flex items-baseline justify-between gap-2 mb-2">
                  <span className="text-xs font-semibold text-slate-800">{item.shortLabel}</span>
                  <span className="text-xs font-mono-num text-slate-600">
                    {item.correct}/{item.total} benar
                  </span>
                </div>
                <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      pct >= 80 ? 'bg-emerald-600' : pct >= 60 ? 'bg-blue-600' : 'bg-amber-600'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {submissionId ? (
          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-emerald-700">
            <CloudCheck className="w-4 h-4 shrink-0" />
            <span>
              Tersimpan otomatis ke Firebase Firestore (ID: <span className="font-mono-num">{submissionId}</span>)
            </span>
          </div>
        ) : (
          <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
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

      {/* Answer Key & Explanations */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
        <h2 className="text-lg font-semibold text-slate-900">Pembahasan Lengkap (20 Soal)</h2>
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              filterMode === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Semua (20)
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('wrong')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              filterMode === 'wrong' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Salah ({20 - correctCount})
          </button>
          {TOPICS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilterMode(t.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                filterMode === t.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.shortLabel}
            </button>
          ))}
        </div>
      </div>

      {filteredQuestions.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
          Tidak ada jawaban yang salah pada evaluasi ini. Kerja bagus!
        </div>
      ) : (
        <div className="space-y-4">
          {filteredQuestions.map((q) => {
            const userAns = answers[q.id - 1];
            const isCorrect = userAns === q.correctIndex;
            const isUnanswered = userAns === -1;

            return (
              <article
                key={q.id}
                className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-100">
                  <div className="text-xs font-medium text-slate-500 flex items-center gap-2">
                    <span className="font-mono-num text-slate-900 font-semibold">Soal {q.id}</span>
                    <span aria-hidden="true">·</span>
                    <span>{TOPIC_MAP[q.topic].label}</span>
                  </div>

                  {isCorrect ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      Jawaban Benar
                    </span>
                  ) : isUnanswered ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                      <MinusCircle className="w-4 h-4 shrink-0" />
                      Tidak Dijawab
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700">
                      <XCircle className="w-4 h-4 shrink-0" />
                      Jawaban Kurang Tepat
                    </span>
                  )}
                </div>

                <div className="text-sm sm:text-base text-slate-900 mb-4 leading-relaxed">
                  <MathText text={q.questionLatex} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4 text-sm">
                  <div
                    className={`px-3.5 py-2.5 rounded-lg border ${
                      isCorrect
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                        : 'bg-rose-50/60 border-rose-200 text-rose-900'
                    }`}
                  >
                    <span className="block text-xs text-slate-500 mb-0.5">Jawaban Anda</span>
                    {isUnanswered ? (
                      <span className="italic text-slate-500">Belum dipilih</span>
                    ) : (
                      <span className="font-medium">
                        {OPTION_LETTERS[userAns]}. <MathText text={q.optionsLatex[userAns]} />
                      </span>
                    )}
                  </div>

                  <div className="px-3.5 py-2.5 rounded-lg border bg-emerald-50/70 border-emerald-200 text-emerald-900">
                    <span className="block text-xs text-slate-500 mb-0.5">Kunci Jawaban</span>
                    <span className="font-medium">
                      {OPTION_LETTERS[q.correctIndex]}. <MathText text={q.optionsLatex[q.correctIndex]} />
                    </span>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <span className="font-semibold text-slate-900 mr-1.5">Pembahasan:</span>
                  <MathText text={q.explanationLatex} />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
