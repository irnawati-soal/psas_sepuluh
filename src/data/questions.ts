export type MathTopic = 'eksponen' | 'bentukAkar' | 'spldv' | 'spltv';

export interface TopicInfo {
  id: MathTopic;
  label: string;
  shortLabel: string;
  description: string;
  questionCount: number;
}

export interface MathQuestion {
  id: number;
  topic: MathTopic;
  questionLatex: string;
  optionsLatex: [string, string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3 | 4;
  explanationLatex: string;
}

export const TOPICS: TopicInfo[] = [
  {
    id: 'eksponen',
    label: 'Bilangan Berpangkat',
    shortLabel: 'Berpangkat',
    description: 'Sifat eksponen, pangkat negatif, pangkat pecahan, dan persamaan pangkat sederhana.',
    questionCount: 5,
  },
  {
    id: 'bentukAkar',
    label: 'Bentuk Akar & Rasionalisasi',
    shortLabel: 'Bentuk Akar',
    description: 'Operasi penjumlahan, perkalian sekawan, dan merasionalkan penyebut akar.',
    questionCount: 5,
  },
  {
    id: 'spldv',
    label: 'Sistem Persamaan Linear Dua Variabel',
    shortLabel: 'SPLDV',
    description: 'Metode eliminasi, substitusi, dan penerapan soal cerita dua variabel.',
    questionCount: 5,
  },
  {
    id: 'spltv',
    label: 'Sistem Persamaan Linear Tiga Variabel',
    shortLabel: 'SPLTV',
    description: 'Penyelesaian aljabar tiga variabel dan pemodelan masalah kontekstual.',
    questionCount: 5,
  },
];

export const TOPIC_MAP: Record<MathTopic, TopicInfo> = {
  eksponen: TOPICS[0],
  bentukAkar: TOPICS[1],
  spldv: TOPICS[2],
  spltv: TOPICS[3],
};

export const MATH_QUESTIONS: MathQuestion[] = [
  // 1-5: Bilangan Berpangkat
  {
    id: 1,
    topic: 'eksponen',
    questionLatex: 'Hasil sederhana dari $\\dfrac{2^5 \\cdot 2^{-2}}{2^2}$ adalah $\\dots$',
    optionsLatex: ['$1$', '$2$', '$4$', '$8$', '$16$'],
    correctIndex: 1,
    explanationLatex:
      'Gunakan sifat $a^m \\cdot a^n = a^{m+n}$ dan $\\dfrac{a^m}{a^n} = a^{m-n}$: $\\dfrac{2^{5 + (-2)}}{2^2} = \\dfrac{2^3}{2^2} = 2^{3-2} = 2^1 = 2$.',
  },
  {
    id: 2,
    topic: 'eksponen',
    questionLatex: 'Bentuk sederhana dari $(3a^2 b^{-3})^2 \\cdot (a^{-1} b^2)^3$ dalam pangkat positif adalah $\\dots$',
    optionsLatex: ['$9a$', '$9ab$', '$\\dfrac{9a}{b}$', '$6a$', '$9a^7 b^{12}$'],
    correctIndex: 0,
    explanationLatex:
      '$(3^2 a^{2\\cdot 2} b^{-3\\cdot 2}) \\cdot (a^{-1\\cdot 3} b^{2\\cdot 3}) = (9a^4 b^{-6}) \\cdot (a^{-3} b^6) = 9 a^{4-3} b^{-6+6} = 9 a^1 b^0 = 9a$.',
  },
  {
    id: 3,
    topic: 'eksponen',
    questionLatex: 'Nilai dari $16^{\\frac{3}{4}} + 27^{\\frac{2}{3}} - 25^{\\frac{1}{2}}$ adalah $\\dots$',
    optionsLatex: ['$8$', '$10$', '$12$', '$14$', '$22$'],
    correctIndex: 2,
    explanationLatex:
      'Ubah ke bilangan pokok prima: $(2^4)^{\\frac{3}{4}} + (3^3)^{\\frac{2}{3}} - (5^2)^{\\frac{1}{2}} = 2^3 + 3^2 - 5^1 = 8 + 9 - 5 = 12$.',
  },
  {
    id: 4,
    topic: 'eksponen',
    questionLatex: 'Diketahui $x = 2$ dan $y = 3$. Nilai dari $\\left(\\dfrac{x^{-1} y^2}{x^2 y^{-1}}\\right)^{-1}$ adalah $\\dots$',
    optionsLatex: ['$\\dfrac{27}{8}$', '$\\dfrac{8}{27}$', '$\\dfrac{4}{9}$', '$\\dfrac{9}{4}$', '$\\dfrac{2}{3}$'],
    correctIndex: 1,
    explanationLatex:
      'Sederhanakan terlebih dahulu: $\\left(x^{-1-2} y^{2-(-1)}\\right)^{-1} = \\left(x^{-3} y^3\\right)^{-1} = x^3 y^{-3} = \\dfrac{x^3}{y^3} = \\dfrac{2^3}{3^3} = \\dfrac{8}{27}$.',
  },
  {
    id: 5,
    topic: 'eksponen',
    questionLatex: 'Jika $2^{3x - 1} = 32$, maka nilai $x$ yang memenuhi adalah $\\dots$',
    optionsLatex: ['$1$', '$2$', '$3$', '$4$', '$5$'],
    correctIndex: 1,
    explanationLatex:
      'Karena $32 = 2^5$, maka $2^{3x - 1} = 2^5 \\implies 3x - 1 = 5 \\implies 3x = 6 \\implies x = 2$.',
  },

  // 6-10: Bentuk Akar & Merasionalkan Penyebut Akar
  {
    id: 6,
    topic: 'bentukAkar',
    questionLatex: 'Bentuk sederhana dari $\\sqrt{75} + 2\\sqrt{12} - \\sqrt{27}$ adalah $\\dots$',
    optionsLatex: ['$4\\sqrt{3}$', '$5\\sqrt{3}$', '$6\\sqrt{3}$', '$7\\sqrt{3}$', '$8\\sqrt{3}$'],
    correctIndex: 2,
    explanationLatex:
      '$\\sqrt{75} = 5\\sqrt{3}$, $2\\sqrt{12} = 2(2\\sqrt{3}) = 4\\sqrt{3}$, dan $\\sqrt{27} = 3\\sqrt{3}$. Maka $5\\sqrt{3} + 4\\sqrt{3} - 3\\sqrt{3} = 6\\sqrt{3}$.',
  },
  {
    id: 7,
    topic: 'bentukAkar',
    questionLatex: 'Hasil dari $(2\\sqrt{3} + \\sqrt{5})(2\\sqrt{3} - \\sqrt{5})$ adalah $\\dots$',
    optionsLatex: ['$5$', '$7$', '$17$', '$7 - 4\\sqrt{15}$', '$12 + \\sqrt{5}$'],
    correctIndex: 1,
    explanationLatex:
      'Gunakan identitas $(a+b)(a-b) = a^2 - b^2$: $(2\\sqrt{3})^2 - (\\sqrt{5})^2 = 4 \\cdot 3 - 5 = 12 - 5 = 7$.',
  },
  {
    id: 8,
    topic: 'bentukAkar',
    questionLatex: 'Bentuk rasional dari pecahan $\\dfrac{6}{\\sqrt{3}}$ adalah $\\dots$',
    optionsLatex: ['$\\sqrt{3}$', '$2\\sqrt{3}$', '$3\\sqrt{3}$', '$6\\sqrt{3}$', '$\\dfrac{2}{3}\\sqrt{3}$'],
    correctIndex: 1,
    explanationLatex:
      'Kalikan pembilang dan penyebut dengan $\\sqrt{3}$: $\\dfrac{6}{\\sqrt{3}} \\cdot \\dfrac{\\sqrt{3}}{\\sqrt{3}} = \\dfrac{6\\sqrt{3}}{3} = 2\\sqrt{3}$.',
  },
  {
    id: 9,
    topic: 'bentukAkar',
    questionLatex: 'Bentuk sederhana setelah merasionalkan penyebut dari $\\dfrac{8}{3 - \\sqrt{5}}$ adalah $\\dots$',
    optionsLatex: ['$6 - 2\\sqrt{5}$', '$6 + 2\\sqrt{5}$', '$3 + \\sqrt{5}$', '$2 + 6\\sqrt{5}$', '$12 + 4\\sqrt{5}$'],
    correctIndex: 1,
    explanationLatex:
      'Kalikan dengan sekawan $(3 + \\sqrt{5})$: $\\dfrac{8(3 + \\sqrt{5})}{3^2 - (\\sqrt{5})^2} = \\dfrac{8(3 + \\sqrt{5})}{9 - 5} = \\dfrac{8(3 + \\sqrt{5})}{4} = 2(3 + \\sqrt{5}) = 6 + 2\\sqrt{5}$.',
  },
  {
    id: 10,
    topic: 'bentukAkar',
    questionLatex: 'Bentuk rasional dari $\\dfrac{\\sqrt{5} + \\sqrt{2}}{\\sqrt{5} - \\sqrt{2}}$ adalah $\\dots$',
    optionsLatex: [
      '$\\dfrac{7 - 2\\sqrt{10}}{3}$',
      '$\\dfrac{7 + 2\\sqrt{10}}{3}$',
      '$\\dfrac{3 + 2\\sqrt{10}}{3}$',
      '$7 + 2\\sqrt{10}$',
      '$\\dfrac{7 + \\sqrt{10}}{3}$',
    ],
    correctIndex: 1,
    explanationLatex:
      'Kalikan dengan sekawan $(\\sqrt{5} + \\sqrt{2})$: $\\dfrac{(\\sqrt{5} + \\sqrt{2})^2}{5 - 2} = \\dfrac{5 + 2\\sqrt{10} + 2}{3} = \\dfrac{7 + 2\\sqrt{10}}{3}$.',
  },

  // 11-15: SPLDV
  {
    id: 11,
    topic: 'spldv',
    questionLatex: 'Diketahui sistem persamaan $2x + y = 11$ dan $x - y = 1$. Nilai $x$ dan $y$ berturut-turut adalah $\\dots$',
    optionsLatex: [
      '$x = 3, y = 4$',
      '$x = 4, y = 3$',
      '$x = 5, y = 1$',
      '$x = 2, y = 7$',
      '$x = 4, y = -3$',
    ],
    correctIndex: 1,
    explanationLatex:
      'Jumlahkan kedua persamaan: $(2x + y) + (x - y) = 11 + 1 \\implies 3x = 12 \\implies x = 4$. Substitusikan ke $x - y = 1 \\implies 4 - y = 1 \\implies y = 3$.',
  },
  {
    id: 12,
    topic: 'spldv',
    questionLatex: 'Jika $(x, y)$ merupakan penyelesaian dari $3x + 2y = 16$ dan $2x - y = 6$, maka nilai $4x - 3y$ adalah $\\dots$',
    optionsLatex: ['$6$', '$8$', '$10$', '$12$', '$14$'],
    correctIndex: 2,
    explanationLatex:
      'Dari $2x - y = 6$ diperoleh $y = 2x - 6$. Substitusikan ke $3x + 2(2x - 6) = 16 \\implies 7x = 28 \\implies x = 4$, sehingga $y = 2(4) - 6 = 2$. Jadi $4x - 3y = 4(4) - 3(2) = 10$.',
  },
  {
    id: 13,
    topic: 'spldv',
    questionLatex:
      'Harga $3$ buku tulis dan $2$ pulpen adalah $\\text{Rp}21.000,00$, sedangkan harga $2$ buku tulis dan $5$ pulpen yang sama adalah $\\text{Rp}25.000,00$. Harga $1$ buku tulis adalah $\\dots$',
    optionsLatex: [
      '$\\text{Rp}3.000,00$',
      '$\\text{Rp}4.000,00$',
      '$\\text{Rp}4.500,00$',
      '$\\text{Rp}5.000,00$',
      '$\\text{Rp}6.000,00$',
    ],
    correctIndex: 3,
    explanationLatex:
      'Misalkan buku $= b$ dan pulpen $= p$. Dari $3b + 2p = 21.000$ (kali $5$) dan $2b + 5p = 25.000$ (kali $2$), eliminasi $p$: $15b - 4b = 105.000 - 50.000 \\implies 11b = 55.000 \\implies b = \\text{Rp}5.000,00$.',
  },
  {
    id: 14,
    topic: 'spldv',
    questionLatex:
      'Keliling sebuah persegi panjang adalah $44\\text{ cm}$. Jika selisih antara panjang dan lebarnya adalah $6\\text{ cm}$, maka luas persegi panjang tersebut adalah $\\dots$',
    optionsLatex: [
      '$96\\text{ cm}^2$',
      '$108\\text{ cm}^2$',
      '$112\\text{ cm}^2$',
      '$120\\text{ cm}^2$',
      '$128\\text{ cm}^2$',
    ],
    correctIndex: 2,
    explanationLatex:
      'Diketahui $2(p + l) = 44 \\implies p + l = 22$ dan $p - l = 6$. Jumlahkan: $2p = 28 \\implies p = 14\\text{ cm}$, lalu $l = 8\\text{ cm}$. Luas $= 14 \\times 8 = 112\\text{ cm}^2$.',
  },
  {
    id: 15,
    topic: 'spldv',
    questionLatex:
      'Di tempat parkir terdapat $30$ kendaraan yang terdiri dari sepeda motor (2 roda) dan mobil (4 roda). Jika jumlah seluruh roda kendaraan adalah $84$ buah, maka banyak mobil di tempat parkir adalah $\\dots$',
    optionsLatex: ['$10$', '$12$', '$14$', '$16$', '$18$'],
    correctIndex: 1,
    explanationLatex:
      'Misalkan motor $= m$ dan mobil $= b$. $m + b = 30$ dan $2m + 4b = 84 \\implies m + 2b = 42$. Kurangkan persamaan kedua dengan pertama: $b = 42 - 30 = 12$ mobil.',
  },

  // 16-20: SPLTV
  {
    id: 16,
    topic: 'spltv',
    questionLatex:
      'Diketahui sistem persamaan $x + y + z = 6$, $x - y + z = 2$, dan $2x + y - z = 1$. Nilai dari $x + 2y + 3z$ adalah $\\dots$',
    optionsLatex: ['$10$', '$12$', '$14$', '$16$', '$18$'],
    correctIndex: 2,
    explanationLatex:
      'Kurangkan pers. (1) dan (2): $2y = 4 \\implies y = 2$. Maka $x + z = 4$ dan $2x - z = -1$. Jumlahkan: $3x = 3 \\implies x = 1$, $z = 3$. Jadi $x + 2y + 3z = 1 + 2(2) + 3(3) = 14$.',
  },
  {
    id: 17,
    topic: 'spltv',
    questionLatex:
      'Jika $(x, y, z)$ merupakan penyelesaian dari $2x + y + z = 9$, $x + 2y - z = 3$, dan $3x - y + 2z = 10$, maka nilai $x \\cdot y \\cdot z$ adalah $\\dots$',
    optionsLatex: ['$6$', '$8$', '$10$', '$12$', '$18$'],
    correctIndex: 3,
    explanationLatex:
      'Jumlahkan pers. (1) dan (2): $3x + 3y = 12 \\implies x + y = 4$. Jumlahkan $2\\times$pers. (2) dengan pers. (3): $5x + 3y = 16$. Substitusi $y = 4 - x$ menghasilkan $2x + 12 = 16 \\implies x = 2, y = 2, z = 3$. Jadi $x \\cdot y \\cdot z = 2 \\cdot 2 \\cdot 3 = 12$.',
  },
  {
    id: 18,
    topic: 'spltv',
    questionLatex:
      'Jumlah tiga bilangan adalah $27$. Bilangan pertama ditambah bilangan kedua sama dengan $17$, sedangkan bilangan kedua ditambah bilangan ketiga sama dengan $19$. Selisih antara bilangan ketiga dan bilangan pertama adalah $\\dots$',
    optionsLatex: ['$1$', '$2$', '$3$', '$4$', '$5$'],
    correctIndex: 1,
    explanationLatex:
      '$a + b + c = 27$ dan $a + b = 17 \\implies c = 10$. Dari $b + c = 19 \\implies b = 9$, sehingga $a = 8$. Selisih bilangan ketiga dan pertama adalah $c - a = 10 - 8 = 2$.',
  },
  {
    id: 19,
    topic: 'spltv',
    questionLatex:
      'Di koperasi sekolah, Ani membeli $2$ buku, $1$ pensil, dan $1$ penghapus seharga $\\text{Rp}14.000,00$. Budi membeli $1$ buku, $2$ pensil, dan $1$ penghapus seharga $\\text{Rp}11.000,00$. Citra membeli $3$ buku, $2$ pensil, dan $1$ penghapus seharga $\\text{Rp}21.000,00$. Harga $1$ buah buku adalah $\\dots$',
    optionsLatex: [
      '$\\text{Rp}2.000,00$',
      '$\\text{Rp}3.000,00$',
      '$\\text{Rp}4.000,00$',
      '$\\text{Rp}5.000,00$',
      '$\\text{Rp}6.000,00$',
    ],
    correctIndex: 3,
    explanationLatex:
      'Misalkan buku $= b$, pensil $= p$, penghapus $= h$. Kurangkan belanja Citra ($3b + 2p + h = 21.000$) dengan belanja Budi ($b + 2p + h = 11.000$): $2b = 10.000 \\implies b = \\text{Rp}5.000,00$.',
  },
  {
    id: 20,
    topic: 'spltv',
    questionLatex:
      'Diketahui $\\dfrac{1}{x} + \\dfrac{1}{y} = 5$, $\\dfrac{1}{y} + \\dfrac{1}{z} = 7$, dan $\\dfrac{1}{x} + \\dfrac{1}{z} = 6$. Nilai dari $x + y + z$ adalah $\\dots$',
    optionsLatex: [
      '$\\dfrac{11}{12}$',
      '$\\dfrac{13}{12}$',
      '$\\dfrac{12}{13}$',
      '$\\dfrac{5}{6}$',
      '$\\dfrac{7}{12}$',
    ],
    correctIndex: 1,
    explanationLatex:
      'Misalkan $p = \\frac{1}{x}, q = \\frac{1}{y}, r = \\frac{1}{z}$. Jumlahkan ketiga persamaan: $2(p+q+r) = 18 \\implies p+q+r = 9$. Diperoleh $p=2, q=3, r=4$, sehingga $x=\\frac{1}{2}, y=\\frac{1}{3}, z=\\frac{1}{4}$. Maka $x+y+z = \\frac{6+4+3}{12} = \\frac{13}{12}$.',
  },
];
