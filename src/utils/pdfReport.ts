import { jsPDF } from 'jspdf';

export interface PdfReportData {
  studentName: string;
  studentClass: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  scoreEksponen: number;
  scoreBentukAkar: number;
  scoreSpldv: number;
  scoreSpltv: number;
  durationSeconds: number;
  submittedAtDate?: Date;
  submissionId?: string | null;
}

function getPredicate(score: number): string {
  if (score >= 90) return 'Sangat Baik';
  if (score >= 75) return 'Baik (Tuntas)';
  if (score >= 60) return 'Cukup';
  return 'Perlu Pendalaman';
}

function formatDuration(secs: number): string {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m} menit ${s} detik`;
}

export function downloadResultPdf(data: PdfReportData): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 20;
  const contentWidth = pageWidth - marginX * 2;
  let y = 24;

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  doc.text('LAPORAN HASIL EVALUASI MATEMATIKA', marginX, y);

  y += 6.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(
    'Materi: Bilangan Berpangkat, Bentuk Akar & Rasionalisasi, SPLDV, dan SPLTV',
    marginX,
    y
  );

  y += 5;
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.4);
  doc.line(marginX, y, pageWidth - marginX, y);

  // Student Identity Block
  y += 10;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(marginX, y, contentWidth, 36, 2.5, 2.5, 'FD');

  const dateText = new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(data.submittedAtDate || new Date());

  const leftColX = marginX + 6;
  const valOffsetX = marginX + 44;

  doc.setFontSize(10);
  const rows: Array<[string, string]> = [
    ['Nama Siswa', data.studentName],
    ['Kelas', data.studentClass],
    ['Waktu Selesai', dateText],
    ['Durasi Pengerjaan', formatDuration(data.durationSeconds)],
  ];

  let rowY = y + 8.5;
  for (const [label, value] of rows) {
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(label, leftColX, rowY);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(`:  ${value}`, valOffsetX, rowY);
    rowY += 7.2;
  }

  // Overall Score Card
  y += 45;
  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(191, 219, 254);
  doc.roundedRect(marginX, y, contentWidth, 30, 2.5, 2.5, 'FD');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(30, 64, 175);
  doc.text('NILAI AKHIR EVALUASI', marginX + 6, y + 8.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(29, 78, 216);
  doc.text(`${data.score} / 100`, marginX + 6, y + 20.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  doc.text(
    `Predikat: ${getPredicate(data.score)}   |   Benar: ${data.correctCount} dari ${data.totalQuestions} soal`,
    marginX + 58,
    y + 19.5
  );

  // Per-Topic Breakdown Table
  y += 42;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(15, 23, 42);
  doc.text('Rincian Capaian per Materi', marginX, y);

  y += 5;
  const colTopicX = marginX + 4;
  const colCorrectX = marginX + 115;
  const colPctX = marginX + 150;

  // Table Header
  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(203, 213, 225);
  doc.rect(marginX, y, contentWidth, 9.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  doc.text('Topik Materi', colTopicX, y + 6.3);
  doc.text('Jawaban Benar', colCorrectX, y + 6.3);
  doc.text('Persentase', colPctX, y + 6.3);

  const topics = [
    { label: '01. Bilangan Berpangkat', correct: data.scoreEksponen, total: 5 },
    { label: '02. Bentuk Akar & Merasionalkan Penyebut', correct: data.scoreBentukAkar, total: 5 },
    { label: '03. Sistem Persamaan Linear Dua Variabel (SPLDV)', correct: data.scoreSpldv, total: 5 },
    { label: '04. Sistem Persamaan Linear Tiga Variabel (SPLTV)', correct: data.scoreSpltv, total: 5 },
  ];

  y += 9.5;
  topics.forEach((t, idx) => {
    const pct = Math.round((t.correct / t.total) * 100);
    doc.setFillColor(idx % 2 === 0 ? 255 : 248, idx % 2 === 0 ? 255 : 250, idx % 2 === 0 ? 255 : 252);
    doc.setDrawColor(226, 232, 240);
    doc.rect(marginX, y, contentWidth, 10, 'FD');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59);
    doc.text(t.label, colTopicX, y + 6.5);

    doc.setFont('helvetica', 'bold');
    doc.text(`${t.correct} / ${t.total} soal`, colCorrectX, y + 6.5);
    doc.text(`${pct}%`, colPctX, y + 6.5);
    y += 10;
  });

  // Verification / Firebase Status Footer
  y += 14;
  doc.setDrawColor(226, 232, 240);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  const statusLine = data.submissionId
    ? `Status Penyimpanan: Tersimpan di Firebase Firestore (ID: ${data.submissionId})`
    : 'Status Penyimpanan: Hasil lokal (belum disinkronkan ke Firebase Firestore)';
  doc.text(statusLine, marginX, y);

  y += 5.5;
  doc.text(
    'Catatan: Laporan ini hanya memuat rekapitulasi nilai tanpa menampilkan soal maupun kunci jawaban.',
    marginX,
    y
  );

  const safeName = data.studentName
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
  const safeClass = data.studentClass
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '');

  doc.save(`Hasil_Matematika_${safeName || 'Siswa'}_${safeClass || 'Kelas'}.pdf`);
}
