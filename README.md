# Tentang Lian/Lily

Bio link + kuis "Seberapa kenal kamu sama Lian/Lily?" + kotak pesan anonim + inbox admin.
Tampilan memakai desain asli (Aurora Glass); backend memakai Node.js + Express.

## Menjalankan di VS Code
1. Buka folder ini di VS Code (File > Open Folder).
2. Buka terminal VS Code, lalu jalankan:

       npm install
       npm start

3. Buka http://localhost:3000 di browser.
   (Butuh internet untuk Tailwind CDN dan Google Fonts, sama seperti desain aslinya.)

Butuh Node.js 18 atau lebih baru (https://nodejs.org).

## Akses
- Pengunjung: tanpa sandi. Bisa kuis, lihat skor, dan kirim pesan anonim.
- Admin (Lian): sandi `liancantik06`. Bisa buka Riwayat dan Admin/statistik.
  Ganti sandi lewat environment variable ADMIN_PASSWORD, contoh:
  `ADMIN_PASSWORD=sandibaru npm start`
  (PowerShell: `$env:ADMIN_PASSWORD="sandibaru"; npm start`)

## Kuis
- 10 pilihan ganda dinilai (kunci: c,d,d,b,a,d,a,b,a,a). Skor tampil setelah selesai.
- Esai (bagian B, C, D) tidak dinilai dan dipilih acak tiap sesi.
  Jumlahnya diatur di questions.js (ESSAY_PER_SECTION).
- Kunci jawaban dan penilaian ada di server, tidak terlihat di browser.

## Data
Disimpan di data/db.json (dibuat otomatis). Hapus file itu untuk mengosongkan semua riwayat.

## Struktur
    server.js        backend dan API
    questions.js     bank pertanyaan + kunci jawaban
    public/          halaman (desain asli) + public/assets/*.js (logika)
    data/db.json     penyimpanan
