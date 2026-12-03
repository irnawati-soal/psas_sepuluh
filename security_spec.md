# Security Specification & Payload Audit

## 1. Data Invariants
1. Setiap dokumen di `/quizSubmissions/{submissionId}` wajib terikat pada `studentUid == request.auth.uid` milik pengguna Google terverifikasi (`email_verified == true`).
2. `submissionId` wajib valid (`^[a-zA-Z0-9_\-]+$`, panjang 1–128 karakter).
3. `studentName` (2–100 karakter), `studentClass` (1–50 karakter), dan seluruh field numerik wajib berada dalam batas valid (`score` 0–100, `correctCount` 0–20, `totalQuestions == 20`, masing-masing skor topik 0–5, `durationSeconds` 0–86400).
4. `answers` wajib berupa array tepat sepanjang 20 elemen bertipe `int` (diperiksa dengan batas dan indeks awal/akhir).
5. `submittedAt` wajib sama dengan `request.time` (tidak boleh dipalsukan klien).
6. Dokumen `quizSubmissions` bersifat immutable setelah dibuat (`allow update: if false`), dan hanya pemilik (`resource.data.studentUid == request.auth.uid`) atau guru/admin terverifikasi (`irna.wati@smkn1sidayu.sch.id`) yang boleh membaca (`get` dan `list`).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Write**: Mengirim `create` ke `/quizSubmissions/sub1` tanpa `request.auth` -> `PERMISSION_DENIED`.
2. **Unverified Email Spoof**: Mengirim `create` atau `list` dengan `email: "irna.wati@smkn1sidayu.sch.id"` dan `email_verified: false` -> `PERMISSION_DENIED`.
3. **Identity Spoofing**: Mengirim `studentUid: "other_user_uid"` saat `request.auth.uid == "student_1"` -> `PERMISSION_DENIED`.
4. **Shadow / Ghost Field Injection**: Menambahkan field ekstra `isAdmin: true` atau `overrideGrade: 100` pada payload -> `PERMISSION_DENIED` (`hasOnly` menolak).
5. **Missing Required Field**: Menghilangkan `scoreSpltv` atau `submittedAt` -> `PERMISSION_DENIED` (`hasAll` menolak).
6. **ID Poisoning**: Menggunakan document ID sepanjang > 128 karakter atau berisi karakter invalid (`../admin`) -> `PERMISSION_DENIED`.
7. **Resource Exhaustion String**: Mengirim `studentName` sepanjang 50.000 karakter -> `PERMISSION_DENIED` (`size() <= 100`).
8. **Score Tampering / Out-of-Bounds**: Mengirim `score: 999` atau `scoreEksponen: 10` -> `PERMISSION_DENIED`.
9. **Client Timestamp Forgery**: Mengirim `submittedAt` ke masa depan/masa lalu bukan `request.time` -> `PERMISSION_DENIED`.
10. **Array Bloat / Type Poisoning**: Mengirim `answers` dengan 500 elemen atau elemen pertama berupa string -> `PERMISSION_DENIED`.
11. **Cross-Student Snooping (`get`/`list`)**: Siswa A mencoba membaca submission milik Siswa B -> `PERMISSION_DENIED`.
12. **Post-Submission Score Mutation (`update`)**: Siswa mencoba `update` dokumennya sendiri untuk mengubah `score` dari 60 menjadi 100 -> `PERMISSION_DENIED` (`allow update: if false`).
