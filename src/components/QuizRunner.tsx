import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Flag,
  CheckCircle2,
  Send,
  Clock,
  AlertTriangle,
  X,
} from 'lucide-react';
import { MATH_QUESTIONS, TOPIC_MAP, TOPICS } from '../data/questions';
import { MathText } from './MathText';

interface QuizRunnerProps {
  studentName: string;
  studentClass: string;
  onSubmitQuiz: (answers: number[], durationSeconds: number) => Promise<void>;
  onCancelQuiz: () => void;
  saving: boolean;
  saveError: string | null;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;

export const QuizRunner: React.FC<QuizRunnerProps> = ({
  studentName,
  studentClass,
  onSubmitQuiz,
  onCancelQuiz,
  saving,
  saveError,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>(() => Array(MATH_QUESTIONS.length).fill(-1));
  const [flagged, setFlagged] = useState<boolean[]>(() => Array(MATH_QUESTIONS.length).fill(false));
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const currentQuestion = MATH_QUESTIONS[currentIndex];
  const answeredCount = answers.filter((ans) => ans !== -1).length;
  const unansweredCount = MATH_QUESTIONS.length - answeredCount;
  const currentTopic = TOPIC_MAP[currentQuestion.topic];

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleSelectOption = React.useCallback((optIndex: number) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[currentIndex] = optIndex;
      return next;
    });
  }, [currentIndex]);

  const toggleFlag = () => {
    setFlagged((prev) => {
      const next = [...prev];
      next[currentIndex] = !next[currentIndex];
      return next;
    });
  };

  // Keyboard navigation for fast user-friendly interaction
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showConfirmModal) return;
      if (e.key === 'ArrowRight') {
        setCurrentIndex((i) => Math.min(MATH_QUESTIONS.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setCurrentIndex((i) => Math.max(0, i - 1));
      } else if (['1', '2', '3', '4', '5'].includes(e.key)) {
        handleSelectOption(Number(e.key) - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showConfirmModal, handleSelectOption]);

  const handleConfirmSubmit = async () => {
    try {
      await onSubmitQuiz(answers, elapsedSeconds);
    } finally {
      setShowConfirmModal(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 lg:py-8">
      {/* Sub-header Bar */}
      <div className="bg-white border border-slate-200 rounded-xl px-4 sm:px-6 py-3.5 mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span className="font-semibold text-slate-900">{studentName}</span>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <span className="text-slate-600">Kelas {studentClass}</span>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <span className="font-mono-num text-xs text-slate-600">
            {answeredCount}/{MATH_QUESTIONS.length} terjawab
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-sm font-mono-num text-slate-700">
            <Clock className="w-4 h-4 text-slate-400" />
            <span>{formatTime(elapsedSeconds)}</span>
          </div>
          <button
            type="button"
            onClick={onCancelQuiz}
            className="text-xs font-medium text-slate-500 hover:text-slate-800 underline underline-offset-4 whitespace-nowrap"
          >
            Ubah Identitas
          </button>
        </div>
      </div>

      {saveError && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm"
        >
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-rose-700" />
          <span>{saveError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Question Stage */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 sm:p-8 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b border-slate-100">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span className="font-mono-num text-blue-700 font-semibold">
                Soal {currentQuestion.id} dari {MATH_QUESTIONS.length}
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentTopic.label}</span>
            </div>

            <button
              type="button"
              onClick={toggleFlag}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                flagged[currentIndex]
                  ? 'bg-amber-50 border-amber-400 text-amber-800'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Flag className="w-3.5 h-3.5" />
              {flagged[currentIndex] ? 'Ditandai Ragu' : 'Tandai Ragu'}
            </button>
          </div>

          <div className="text-base sm:text-lg text-slate-900 leading-relaxed mb-7">
            <MathText text={currentQuestion.questionLatex} />
          </div>

          <div className="space-y-3" role="radiogroup" aria-label={`Pilihan jawaban soal ${currentQuestion.id}`}>
            {currentQuestion.optionsLatex.map((optLatex, idx) => {
              const isSelected = answers[currentIndex] === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full text-left flex items-center gap-4 px-4 py-3.5 min-h-[52px] rounded-xl border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    isSelected
                      ? 'bg-blue-50/80 border-blue-600 text-slate-900'
                      : 'bg-white border-slate-200 text-slate-800 hover:border-slate-300 hover:bg-slate-50/70'
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-semibold font-mono-num shrink-0 border transition-colors ${
                      isSelected
                        ? 'bg-blue-700 border-blue-700 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span className="text-sm sm:text-base leading-snug">
                    <MathText text={optLatex} />
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              disabled={currentIndex === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[42px] text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4" />
              Sebelumnya
            </button>

            {currentIndex < MATH_QUESTIONS.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => Math.min(MATH_QUESTIONS.length - 1, i + 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[42px] text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
              >
                Selanjutnya
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowConfirmModal(true)}
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2 min-h-[42px] text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
              >
                <Send className="w-4 h-4" />
                {saving ? 'Menyimpan...' : 'Kumpulkan Jawaban'}
              </button>
            )}
          </div>
        </div>

        {/* Question Navigator Panel */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-900">Navigasi 20 Soal</h2>
            <span className="text-xs font-mono-num text-slate-500">
              {answeredCount}/20 selesai
            </span>
          </div>

          <div className="space-y-4">
            {TOPICS.map((topic, tIdx) => {
              const startIdx = tIdx * 5;
              const topicIndices = [startIdx, startIdx + 1, startIdx + 2, startIdx + 3, startIdx + 4];
              return (
                <div key={topic.id}>
                  <p className="text-xs font-medium text-slate-500 mb-2">
                    0{tIdx + 1}. {topic.shortLabel}
                  </p>
                  <div className="grid grid-cols-5 gap-2">
                    {topicIndices.map((qIdx) => {
                      const isCurrent = qIdx === currentIndex;
                      const isAnswered = answers[qIdx] !== -1;
                      const isFlagged = flagged[qIdx];

                      let btnStyle = 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50';
                      if (isCurrent) {
                        btnStyle = 'bg-blue-700 border-blue-700 text-white';
                      } else if (isFlagged) {
                        btnStyle = 'bg-amber-50 border-amber-400 text-amber-900';
                      } else if (isAnswered) {
                        btnStyle = 'bg-emerald-50 border-emerald-300 text-emerald-800';
                      }

                      return (
                        <button
                          key={qIdx}
                          type="button"
                          onClick={() => setCurrentIndex(qIdx)}
                          aria-label={`Buka soal ${qIdx + 1}`}
                          className={`relative h-10 rounded-lg border text-xs font-mono-num font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${btnStyle}`}
                        >
                          {qIdx + 1}
                          {isFlagged && !isCurrent && (
                            <span className="sr-only">(ditandai ragu)</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-2 gap-y-2 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-blue-700 inline-block shrink-0" />
              <span>Aktif</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-emerald-50 border border-emerald-300 inline-block shrink-0" />
              <span>Terjawab</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-amber-50 border border-amber-400 inline-block shrink-0" />
              <span>Ragu-ragu</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-white border border-slate-200 inline-block shrink-0" />
              <span>Belum diisi</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowConfirmModal(true)}
            disabled={saving}
            className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-lg transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
            {saving ? 'Menyimpan ke Firebase...' : 'Selesai & Kumpulkan'}
          </button>
        </aside>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-submit-title"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-lg">
            <div className="flex items-start justify-between gap-4 mb-3">
              <h3 id="confirm-submit-title" className="text-lg font-semibold text-slate-900">
                Kumpulkan Jawaban Kuis?
              </h3>
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                aria-label="Tutup dialog"
                className="p-1 text-slate-400 hover:text-slate-700 rounded-md"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              {unansweredCount > 0 ? (
                <>
                  Masih ada <strong className="text-amber-700 font-semibold">{unansweredCount} soal</strong> yang belum Anda isi. Apakah Anda yakin ingin mengumpulkan jawaban sekarang?
                </>
              ) : (
                'Seluruh 20 soal telah terjawab. Setelah dikumpulkan, hasil nilai akan langsung ditampilkan dan dapat diunduh sebagai laporan PDF.'
              )}
            </p>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 mb-5 text-xs text-slate-700 flex items-center justify-between">
              <span>Nama: <strong>{studentName}</strong> ({studentClass})</span>
              <span className="font-mono-num">{answeredCount}/20 terjawab</span>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                disabled={saving}
                className="px-4 py-2 min-h-[40px] text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors"
              >
                Periksa Lagi
              </button>
              <button
                type="button"
                onClick={handleConfirmSubmit}
                disabled={saving}
                className="px-4 py-2 min-h-[40px] text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors"
              >
                {saving ? 'Menyimpan...' : 'Ya, Kumpulkan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
