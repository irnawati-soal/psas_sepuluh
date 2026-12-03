import React, { useState } from 'react';
import { type User } from 'firebase/auth';
import { ArrowRight, BookOpen, CheckCircle2, LogIn, ShieldCheck, AlertCircle } from 'lucide-react';
import { TOPICS } from '../data/questions';
import { BLUEPRINT_LIMITS, validateStudentIdentity } from '../firebase';

interface StartScreenProps {
  user: User | null;
  authLoading: boolean;
  initialName: string;
  initialClass: string;
  onSignInAndStart: (name: string, studentClass: string) => Promise<void>;
  onStartQuiz: (name: string, studentClass: string) => void;
  authError: string | null;
}

const PRESET_CLASSES = ['X-1', 'X-2', 'X-3', 'X AKL 1', 'X PPLG 1', 'X TJKT 1', 'X TKR 1'];

export const StartScreen: React.FC<StartScreenProps> = ({
  user,
  authLoading,
  initialName,
  initialClass,
  onSignInAndStart,
  onStartQuiz,
  authError,
}) => {
  const [name, setName] = useState(initialName);
  const [studentClass, setStudentClass] = useState(initialClass);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const didAutofillRef = React.useRef(false);

  // Sync suggested displayName once when user signs in and name field is empty
  React.useEffect(() => {
    if (user?.displayName && !didAutofillRef.current) {
      didAutofillRef.current = true;
      setName((prev) => (prev.trim() ? prev : user.displayName || ''));
    }
    if (!user) {
      didAutofillRef.current = false;
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErr = validateStudentIdentity(name, studentClass);
    if (validationErr) {
      setFormError(validationErr);
      return;
    }
    setFormError(null);

    if (user) {
      onStartQuiz(name.trim(), studentClass.trim());
      return;
    }

    setSubmitting(true);
    try {
      await onSignInAndStart(name.trim(), studentClass.trim());
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartWithoutLogin = () => {
    const validationErr = validateStudentIdentity(name, studentClass);
    if (validationErr) {
      setFormError(validationErr);
      return;
    }
    setFormError(null);
    onStartQuiz(name.trim(), studentClass.trim());
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 lg:py-12">
      <div className="mb-8 max-w-2xl">
        <p className="text-xs font-medium text-blue-700 tracking-wide mb-2">
          Penilaian Sumatif Matematika · 20 Soal Pilihan Ganda
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
          Evaluasi Bilangan Berpangkat, Bentuk Akar, SPLDV &amp; SPLTV
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
          Lengkapi nama lengkap dan kelas Anda terlebih dahulu sebelum mengerjakan 20 soal pilihan ganda. Nilai dan pembahasan otomatis tersimpan ke akun Anda.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Identitas Awal: Nama dan Kelas */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs">
          <div className="pb-5 mb-6 border-b border-slate-100">
            <h2 className="text-lg font-semibold text-slate-900">Identitas Siswa</h2>
            <p className="text-sm text-slate-500 mt-1">
              Pastikan nama dan kelas sesuai daftar absensi agar rekap nilai tercatat akurat.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            <div>
              <label htmlFor="student-name" className="block text-sm font-medium text-slate-800 mb-2">
                Nama Lengkap
              </label>
              <input
                id="student-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (formError) setFormError(null);
                }}
                maxLength={BLUEPRINT_LIMITS.NAME_MAX}
                placeholder="Masukkan nama lengkap Anda"
                className="w-full h-11 px-3.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-shadow placeholder:text-slate-400"
                required
              />
            </div>

            <div>
              <label htmlFor="student-class" className="block text-sm font-medium text-slate-800 mb-2">
                Kelas
              </label>
              <input
                id="student-class"
                type="text"
                value={studentClass}
                onChange={(e) => {
                  setStudentClass(e.target.value);
                  if (formError) setFormError(null);
                }}
                maxLength={BLUEPRINT_LIMITS.CLASS_MAX}
                placeholder="Contoh: X-1 atau X PPLG 1"
                className="w-full h-11 px-3.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-shadow placeholder:text-slate-400"
                required
              />
              <div className="mt-3">
                <p className="text-xs text-slate-500 mb-2">Pilih cepat kelas:</p>
                <div className="flex flex-wrap gap-2">
                  {PRESET_CLASSES.map((cls) => {
                    const isSelected = studentClass.trim().toUpperCase() === cls;
                    return (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => {
                          setStudentClass(cls);
                          if (formError) setFormError(null);
                        }}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                          isSelected
                            ? 'bg-blue-50 border-blue-600 text-blue-800'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300'
                        }`}
                      >
                        {cls}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {(formError || authError) && (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-sm space-y-2"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-700" />
                  <span>{formError || authError}</span>
                </div>
                {authError && !user && (
                  <button
                    type="button"
                    onClick={handleStartWithoutLogin}
                    className="ml-6 text-xs font-semibold text-blue-800 hover:text-blue-950 underline underline-offset-4"
                  >
                    Tetap lanjutkan kerjakan 20 soal sekarang →
                  </button>
                )}
              </div>
            )}

            <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              {user ? (
                <div className="flex items-center gap-2 text-xs text-emerald-700">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span className="truncate max-w-[260px]">
                    Terhubung: {user.email}
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <ShieldCheck className="w-4 h-4 shrink-0 text-slate-400" />
                  <button
                    type="button"
                    onClick={handleStartWithoutLogin}
                    className="text-left hover:text-slate-800 underline underline-offset-4"
                  >
                    Kerjakan langsung tanpa login Google
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading || submitting}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                {user ? (
                  <>
                    Mulai Mengerjakan (20 Soal)
                    <ArrowRight className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    {submitting ? 'Menghubungkan Google...' : 'Masuk Google & Mulai Kuis'}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Ringkasan Cakupan Materi */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 sm:p-7">
          <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-slate-100">
            <BookOpen className="w-4 h-4 text-blue-700 shrink-0" />
            <h2 className="text-base font-semibold text-slate-900">Komposisi 20 Soal Evaluasi</h2>
          </div>

          <ol className="divide-y divide-slate-100">
            {TOPICS.map((topic, index) => (
              <li key={topic.id} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="text-sm font-semibold text-slate-900">
                    0{index + 1}. {topic.label}
                  </h3>
                  <span className="text-xs font-mono-num text-slate-500 whitespace-nowrap shrink-0">
                    {topic.questionCount} soal
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {topic.description}
                </p>
              </li>
            ))}
          </ol>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Skor Maksimal: <strong className="font-mono-num text-slate-800">100</strong></span>
            <span>Bobot: <strong className="font-mono-num text-slate-800">5 poin / soal</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
};
