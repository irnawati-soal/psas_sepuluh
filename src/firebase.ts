import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  collection,
  setDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const ADMIN_EMAIL = 'irna.wati@smkn1sidayu.sch.id';
export const SUBMISSIONS_COLLECTION = 'quizSubmissions';

// Validation constants synchronized verbatim with firebase-blueprint.json
export const BLUEPRINT_LIMITS = {
  UID_MIN: 1,
  UID_MAX: 128,
  UID_PATTERN: /^[a-zA-Z0-9_\-]+$/,
  NAME_MIN: 2,
  NAME_MAX: 100,
  CLASS_MIN: 1,
  CLASS_MAX: 50,
  TOTAL_QUESTIONS: 20,
};

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

export function formatUserFriendlyError(err: unknown, fallback = 'Terjadi kesalahan saat memproses data.'): string {
  const raw = err instanceof Error ? err.message : String(err);
  let detail = raw;
  try {
    const parsed = JSON.parse(raw) as Partial<FirestoreErrorInfo>;
    if (parsed && typeof parsed.error === 'string') {
      detail = parsed.error;
    }
  } catch {
    // plain string error
  }

  const lower = detail.toLowerCase();
  if (lower.includes('missing or insufficient permissions') || lower.includes('permission-denied')) {
    return 'Akses ditolak oleh aturan keamanan Firestore. Pastikan Anda masuk dengan akun Google terverifikasi dan data sesuai ketentuan.';
  }
  if (lower.includes('quota exceeded')) {
    return 'Kuota harian Firebase Firestore telah tercapai. Silakan coba lagi besok.';
  }
  if (lower.includes('client is offline') || lower.includes('network')) {
    return 'Koneksi ke Firebase terputus. Periksa jaringan internet Anda lalu coba kembali.';
  }
  return detail || fallback;
}

export interface QuizSubmissionPayload {
  studentUid: string;
  studentName: string;
  studentClass: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  scoreEksponen: number;
  scoreBentukAkar: number;
  scoreSpldv: number;
  scoreSpltv: number;
  answers: number[];
  durationSeconds: number;
}

export interface QuizSubmissionRecord extends QuizSubmissionPayload {
  id: string;
  submittedAt: Timestamp | null;
}

export function validateStudentIdentity(name: string, studentClass: string): string | null {
  const trimmedName = name.trim();
  const trimmedClass = studentClass.trim();

  if (trimmedName.length < BLUEPRINT_LIMITS.NAME_MIN) {
    return `Nama lengkap minimal ${BLUEPRINT_LIMITS.NAME_MIN} karakter.`;
  }
  if (trimmedName.length > BLUEPRINT_LIMITS.NAME_MAX) {
    return `Nama lengkap maksimal ${BLUEPRINT_LIMITS.NAME_MAX} karakter.`;
  }
  if (trimmedClass.length < BLUEPRINT_LIMITS.CLASS_MIN) {
    return 'Kelas wajib diisi.';
  }
  if (trimmedClass.length > BLUEPRINT_LIMITS.CLASS_MAX) {
    return `Nama kelas maksimal ${BLUEPRINT_LIMITS.CLASS_MAX} karakter.`;
  }
  return null;
}

export async function saveQuizSubmission(payload: QuizSubmissionPayload): Promise<string> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Silakan masuk dengan akun Google terlebih dahulu sebelum menyimpan hasil.');
  }

  const sanitizedName = payload.studentName.trim().slice(0, BLUEPRINT_LIMITS.NAME_MAX);
  const sanitizedClass = payload.studentClass.trim().slice(0, BLUEPRINT_LIMITS.CLASS_MAX);

  const identityErr = validateStudentIdentity(sanitizedName, sanitizedClass);
  if (identityErr) {
    throw new Error(identityErr);
  }

  if (!BLUEPRINT_LIMITS.UID_PATTERN.test(user.uid)) {
    throw new Error('Format UID pengguna tidak valid.');
  }

  const normalizedAnswers = Array.from({ length: BLUEPRINT_LIMITS.TOTAL_QUESTIONS }, (_, idx) => {
    const val = payload.answers[idx];
    return Number.isInteger(val) && val >= -1 && val <= 4 ? val : -1;
  });

  const scoreEksponen = Math.max(0, Math.min(5, Math.trunc(payload.scoreEksponen)));
  const scoreBentukAkar = Math.max(0, Math.min(5, Math.trunc(payload.scoreBentukAkar)));
  const scoreSpldv = Math.max(0, Math.min(5, Math.trunc(payload.scoreSpldv)));
  const scoreSpltv = Math.max(0, Math.min(5, Math.trunc(payload.scoreSpltv)));
  const correctCount = scoreEksponen + scoreBentukAkar + scoreSpldv + scoreSpltv;
  const score = correctCount * 5;
  const durationSeconds = Math.max(0, Math.min(86400, Math.trunc(payload.durationSeconds)));

  const submissionId = `sub_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  const docPath = `${SUBMISSIONS_COLLECTION}/${submissionId}`;

  try {
    await setDoc(doc(db, SUBMISSIONS_COLLECTION, submissionId), {
      studentUid: user.uid,
      studentName: sanitizedName,
      studentClass: sanitizedClass,
      score,
      correctCount,
      totalQuestions: BLUEPRINT_LIMITS.TOTAL_QUESTIONS,
      scoreEksponen,
      scoreBentukAkar,
      scoreSpldv,
      scoreSpltv,
      answers: normalizedAnswers,
      durationSeconds,
      submittedAt: serverTimestamp(),
    });
    return submissionId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export function subscribeMySubmissions(
  uid: string,
  onData: (records: QuizSubmissionRecord[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, SUBMISSIONS_COLLECTION), where('studentUid', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: QuizSubmissionRecord[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<QuizSubmissionRecord, 'id'>),
      }));
      items.sort((a, b) => {
        const ta = a.submittedAt?.toMillis?.() ?? 0;
        const tb = b.submittedAt?.toMillis?.() ?? 0;
        return tb - ta;
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, SUBMISSIONS_COLLECTION);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeAllSubmissions(
  onData: (records: QuizSubmissionRecord[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, SUBMISSIONS_COLLECTION), orderBy('submittedAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: QuizSubmissionRecord[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<QuizSubmissionRecord, 'id'>),
      }));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, SUBMISSIONS_COLLECTION);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function removeSubmission(submissionId: string): Promise<void> {
  const docPath = `${SUBMISSIONS_COLLECTION}/${submissionId}`;
  try {
    await deleteDoc(doc(db, SUBMISSIONS_COLLECTION, submissionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}
