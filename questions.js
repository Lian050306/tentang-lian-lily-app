// ============================================================
//  BANK PERTANYAAN "TENTANG LIAN/LILY"
//  - Bagian A (pilihan ganda) dinilai: kunci jawaban ada di `correct`
//    (index 0 = a, 1 = b, 2 = c, 3 = d). Kunci TIDAK dikirim ke pengunjung.
//  - Bagian B, C, D (esai) tidak dinilai.
//  - Ubah ESSAY_PER_SECTION kalau mau jumlah esai per sesi lebih banyak
//    (maks 10 per bagian). Esai dipilih acak tiap sesi kuis.
// ============================================================

const ESSAY_PER_SECTION = { B: 1, C: 1, D: 1 };

const SECTION_LABEL = {
  A: 'Pilihan Ganda',
  B: 'Tebak Tentang Lian/Lily',
  C: 'Kenalan Lebih Dalam',
  D: 'Santai Aja',
};

const MC = [
  { q: 'Warna favorit Lian/Lily apa?', o: ['Pink', 'Biru', 'Hitam', 'Ungu'], c: 2 },
  { q: 'Lian/Lily paling suka minuman apa?', o: ['Kopi', 'Boba', 'Matcha', 'Teh manis'], c: 3 },
  { q: 'Kalau lagi sedih, Lian/Lily biasanya...', o: ['Diam saja', 'Dengerin musik', 'Cerita ke orang', 'Tidur'], c: 3 },
  { q: 'Lian/Lily paling takut sama apa?', o: ['Gelap', 'Ketinggian', 'Sendirian', 'Serangga'], c: 1 },
  { q: 'Lian/Lily suka makanan yang rasanya...', o: ['Pedas', 'Manis', 'Asin', 'Asam'], c: 0 },
  { q: 'Lian/Lily paling sering begadang karena...', o: ['Nonton', 'Main HP', 'Kerjaan', 'Overthinking'], c: 3 },
  { q: 'Tempat yang paling bikin Lian/Lily nyaman?', o: ['Kamar', 'Kafe', 'Alam', 'Rumah teman'], c: 0 },
  { q: 'Lian/Lily lebih suka...', o: ['Suasana ramai', 'Suasana tenang', 'Tergantung mood', 'Dua-duanya'], c: 1 },
  { q: 'Genre lagu yang paling Lian/Lily suka?', o: ['Pop', 'R&B', 'Indie', 'K-pop'], c: 0 },
  { q: 'Kalau Lian/Lily jadi hewan, paling mirip...', o: ['Kucing', 'Anjing', 'Kelinci', 'Burung'], c: 0 },
];

const B = [
  'Sebutkan 3 kata yang paling menggambarkan Lian/Lily!',
  'Apa kebiasaan kecil Lian/Lily yang paling kamu ingat?',
  'Kalau Lian/Lily punya superhero, kekuatan apa yang paling dia pengen?',
  'Apa hal yang paling bikin Lian/Lily ketawa?',
  'Apa hal yang paling bikin Lian/Lily kesel?',
  'Menurut kamu, Lian/Lily paling cocok jadi apa kalau bukan dirinya sekarang?',
  'Apa lagu yang kalau didengar langsung inget Lian/Lily?',
  'Apa satu hal yang kamu pengen tahu tentang Lian/Lily tapi belum pernah nanya?',
  'Kalau Lian/Lily punya warna aura, warna apa dan kenapa?',
  'Apa momen paling berkesan antara kamu dan Lian/Lily?',
];

const C = [
  'Apa kesan pertama kamu waktu ketemu Lian/Lily?',
  'Apa hal yang bikin kamu respect sama Lian/Lily?',
  'Apa satu hal yang pengen kamu bilang ke Lian/Lily tapi belum sempat?',
  'Menurut kamu, apa sisi Lian/Lily yang jarang orang lihat?',
  'Kalau kamu bisa ngasih satu nasihat buat Lian/Lily, apa itu?',
  'Apa hal yang pengen kamu lakukan bareng Lian/Lily?',
  'Apa momen yang bikin kamu merasa dekat sama Lian/Lily?',
  'Kalau Lian/Lily lagi salah, kamu bakal bilang langsung atau nggak?',
  'Apa hal kecil yang pernah Lian/Lily lakuin yang masih kamu ingat?',
  'Bagaimana kamu mendeskripsikan Lian/Lily ke orang lain?',
];

const D = [
  'Kalau Lian/Lily jadi makanan, dia jadi apa?',
  'Kalau Lian/Lily punya lagu tema, lagunya apa?',
  'Lian/Lily lebih cocok jadi karakter di film apa?',
  'Kalau Lian/Lily buka bisnis, kira-kira jualan apa?',
  'Apa emoji yang paling cocok buat Lian/Lily?',
  'Kalau Lian/Lily ikut lomba, paling jago di bidang apa?',
  'Apa hal paling random yang pernah kamu pikirkan tentang Lian/Lily?',
  'Kalau Lian/Lily jadi warna, warna apa?',
  'Lian/Lily itu tipe orang yang... (lanjutkan)',
  'Satu kata buat Lian/Lily?',
];

const BANK = [];
MC.forEach((m, i) => BANK.push({ id: 'A' + (i + 1), section: 'A', type: SECTION_LABEL.A, text: m.q, options: m.o, correct: m.c }));
[['B', B], ['C', C], ['D', D]].forEach(([sec, list]) =>
  list.forEach((t, i) => BANK.push({ id: sec + (i + 1), section: sec, type: SECTION_LABEL[sec], text: t, options: [], correct: null }))
);

const BY_ID = new Map(BANK.map((q) => [q.id, q]));
const MC_QUESTIONS = BANK.filter((q) => q.section === 'A');

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Satu sesi kuis: semua pilihan ganda (urut) + esai acak dari tiap bagian.
function buildQuizSet() {
  const set = MC_QUESTIONS.slice();
  ['B', 'C', 'D'].forEach((sec) => {
    const n = Math.max(0, Math.min(10, ESSAY_PER_SECTION[sec] || 0));
    set.push(...shuffle(BANK.filter((q) => q.section === sec)).slice(0, n));
  });
  // Kunci jawaban tidak ikut dikirim ke browser
  return set.map(({ id, section, type, text, options }) => ({ id, section, type, text, options }));
}

module.exports = { BANK, BY_ID, MC_QUESTIONS, buildQuizSet };
