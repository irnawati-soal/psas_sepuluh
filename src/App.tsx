import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { LogIn, LogOut } from 'lucide-react';
import {
  ADMIN_EMAIL,
  auth,
  formatUserFriendlyError,
  googleProvider,
  saveQuizSubmission,
} from './firebase';
import { MATH_QUESTIONS } from './data/questions';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StartScreen } from './components/StartScreen';
import { QuizRunner } from './components/QuizRunner';
import { ResultView } from './components/ResultView';
import { HistoryView } from './components/HistoryView';

type AppView = 'start' | 'quiz' | 'result' | 'myHistory' | 'adminHistory';

function MainApp() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const [view, setView] = useState<AppView>('start');
  const [studentName, setStudentName] = useState('');
  const [studentClass, setStudentClass] = useState('');

  const [lastAnswers, setLastAnswers] = useState<number[]>(() =>
    Array(MATH_QUESTIONS.length).fill(-1)
  );
  const [lastDuration, setLastDuration] = useState(0);
  const [lastSubmissionId, setLastSubmissionId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const isAdmin = Boolean(user?.emailVerified && user.email === ADMIN_EMAIL);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleGoogleSignIn = async (): Promise<User | null> => {
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      return cred.user;
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code: string }).code)
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError('Proses masuk Google dibatalkan. Anda dapat mencoba lagi atau langsung mengerjakan soal.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Pop-up masuk Google diblokir oleh browser. Izinkan pop-up atau langsung lanjutkan mengerjakan soal.');
      } else if (code === 'auth/unauthorized-domain') {
        setAuthError('Domain preview belum diotorisasi untuk pop-up Google. Anda tetap dapat mengerjakan 20 soal secara langsung.');
      } else {
        setAuthError(`Gagal masuk dengan akun Google (${code || 'autentikasi dibatasi'}). Anda tetap dapat mengerjakan soal.`);
      }
      return null;
    }
  };

  const handleSignInAndStart = async (name: string, cls: string) => {
    const signedUser = await handleGoogleSignIn();
    if (signedUser) {
      setStudentName(name);
      setStudentClass(cls);
      setSaveError(null);
      setLastSubmissionId(null);
      setView('quiz');
    }
  };

  const handleStartQuiz = (name: string, cls: string) => {
    setStudentName(name);
    setStudentClass(cls);
    setSaveError(null);
    setLastSubmissionId(null);
    setView('quiz');
  };

  const handleSignOut = async () => {
    await signOut(auth);
    if (view === 'adminHistory' || view === 'myHistory') {
      setView('start');
    }
  };

  const persistAnswersToFirestore = async (
    answers: number[],
    durationSeconds: number,
    uid: string
  ): Promise<string> => {
    const countByTopic = (topic: string) =>
      MATH_QUESTIONS.reduce(
        (acc, q, idx) => acc + (q.topic === topic && answers[idx] === q.correctIndex ? 1 : 0),
        0
      );

    const scoreEksponen = countByTopic('eksponen');
    const scoreBentukAkar = countByTopic('bentukAkar');
    const scoreSpldv = countByTopic('spldv');
    const scoreSpltv = countByTopic('spltv');
    const correctCount = scoreEksponen + scoreBentukAkar + scoreSpldv + scoreSpltv;

    return saveQuizSubmission({
      studentUid: uid,
      studentName,
      studentClass,
      score: correctCount * 5,
      correctCount,
      totalQuestions: MATH_QUESTIONS.length,
      scoreEksponen,
      scoreBentukAkar,
      scoreSpldv,
      scoreSpltv,
      answers,
      durationSeconds,
    });
  };

  const handleSubmitQuiz = async (answers: number[], durationSeconds: number) => {
    setSaving(true);
    setSaveError(null);
    setLastAnswers(answers);
    setLastDuration(durationSeconds);
    setLastSubmissionId(null);

    try {
      const uid = auth.currentUser?.uid || user?.uid;
      if (!uid) {
        setView('result');
        return;
      }
      const submissionId = await persistAnswersToFirestore(answers, durationSeconds, uid);
      setLastSubmissionId(submissionId);
      setView('result');
    } catch (err) {
      setSaveError(formatUserFriendlyError(err, 'Gagal menyimpan hasil ke Firebase Firestore.'));
      setView('result');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveResultFromResultView = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      let currentUser = auth.currentUser || user;
      if (!currentUser) {
        currentUser = await handleGoogleSignIn();
      }
      if (!currentUser) {
        setSaveError('Masuk dengan Google terlebih dahulu agar nilai dapat disimpan ke Firestore.');
        return;
      }
      const submissionId = await persistAnswersToFirestore(
        lastAnswers,
        lastDuration,
        currentUser.uid
      );
      setLastSubmissionId(submissionId);
    } catch (err) {
      setSaveError(formatUserFriendlyError(err, 'Gagal menyimpan hasil ke Firebase Firestore.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Three-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setView('start')}
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
          >
            Evaluasi Matematika
          </button>

          <nav className="flex items-center gap-5 sm:gap-6 text-sm font-medium text-slate-600 overflow-x-auto">
            <button
              type="button"
              onClick={() => setView('start')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                view === 'start' || view === 'quiz' || view === 'result'
                  ? 'text-slate-900 border-blue-700'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Mulai Kuis
            </button>
            <button
              type="button"
              onClick={() => setView('myHistory')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                view === 'myHistory'
                  ? 'text-slate-900 border-blue-700'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Riwayat Nilai
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setView('adminHistory')}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                  view === 'adminHistory'
                    ? 'text-slate-900 border-blue-700'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                Rekap Guru
              </button>
            )}
          </nav>

          <div className="shrink-0">
            {user ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                Keluar
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  void handleGoogleSignIn();
                }}
                disabled={authLoading}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5" />
                Masuk Google
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {view === 'start' && (
          <StartScreen
            user={user}
            authLoading={authLoading}
            initialName={studentName}
            initialClass={studentClass}
            onSignInAndStart={handleSignInAndStart}
            onStartQuiz={handleStartQuiz}
            authError={authError}
          />
        )}

        {view === 'quiz' && (
          <QuizRunner
            studentName={studentName}
            studentClass={studentClass}
            onSubmitQuiz={handleSubmitQuiz}
            onCancelQuiz={() => setView('start')}
            saving={saving}
            saveError={saveError}
          />
        )}

        {view === 'result' && (
          <ResultView
            studentName={studentName}
            studentClass={studentClass}
            answers={lastAnswers}
            durationSeconds={lastDuration}
            submissionId={lastSubmissionId}
            isSignedIn={Boolean(user)}
            saving={saving}
            saveError={saveError}
            onSaveToFirebase={handleSaveResultFromResultView}
            onRetake={() => {
              setSaveError(null);
              setLastSubmissionId(null);
              setView('quiz');
            }}
            onViewHistory={() => setView(isAdmin ? 'adminHistory' : 'myHistory')}
          />
        )}

        {view === 'myHistory' && (
          <HistoryView
            user={user}
            mode="student"
            onRequestSignIn={async () => {
              await handleGoogleSignIn();
            }}
            onStartNewQuiz={() => setView('start')}
          />
        )}

        {view === 'adminHistory' && (
          <HistoryView
            user={user}
            mode="admin"
            onRequestSignIn={async () => {
              await handleGoogleSignIn();
            }}
            onStartNewQuiz={() => setView('start')}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>Evaluasi Matematika · Bilangan Berpangkat, Bentuk Akar, SPLDV &amp; SPLTV</span>
          <span>20 Soal Pilihan Ganda · Tersimpan di Firebase Firestore</span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MainApp />
    </ErrorBoundary>
  );
}
