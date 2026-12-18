---
name: "Tentang Lian/Lily — Aurora Glass"
description: "Futuristic dark-mode glassmorphism design system with aurora neon gradients (violet, pink-magenta, cyan-tosca, lavender/peach) for an interactive personal mobile space."
---

## Overview

**Tentang Lian/Lily** adalah ruang personal interaktif berbasis mobile (9:16 portrait, dark mode default) yang menggabungkan konsep bio link, kuis interaktif, kotak pesan anonim, dan inbox pribadi dalam satu pengalaman yang kohesif.

Gaya visual memadukan **Glassmorphism** dan **Futuristic Aurora Neon**: permukaan kaca transparan (*frosted glass*) di atas latar *deep navy/charcoal*, dipadukan dengan cahaya *floating orbs*, partikel bintang halus, garis grid tipis, serta aksen gradien neon multi-hue (ungu-violet → pink-magenta → cyan-tosca → lavender/peach). Kesan yang dibangun adalah feminin, aesthetic, dreamy, dan tetap techy tanpa terasa kaku atau kekanak-kanakan.

## Colors

Palet warna dirancang khusus untuk **dark mode** agar warna neon dan gradien aurora tampil menonjol (*pop*) di atas latar gelap yang nyaman di mata.

- **Primary (Violet Neon):** `#E0B6FF` untuk teks/ikon sorotan utama, dengan `primary-container` `#9D4EDD` untuk aksen gradien ungu.
- **Secondary (Pink-Magenta):** `#FFB0CB` dan `secondary-container` `#CF0176` / `aurora-pink` `#FF3D9A` untuk alur Pesan Anonim dan aksen hangat.
- **Tertiary (Cyan-Tosca):** `#00DAF3` dan `tertiary-container` `#008190` / `aurora-cyan` `#00E5FF` untuk alur Kuis Tentang Lian/Lily dan indikator progres.
- **Aurora Accents:** `aurora-lavender` (`#C8A2FF`) dan `aurora-peach` (`#FFB5A7`) untuk sentuhan lembut pada badge, partikel, dan gradien teks.
- **Surfaces:** Menggunakan *deep navy/charcoal* (`#0B0D1A` hingga `#232742`), bukan hitam murni `#000000`, agar teks terang tidak silau (*halation*).

```yaml
colors:
  aurora-violet: "#9D4EDD"
  aurora-pink: "#FF3D9A"
  aurora-cyan: "#00E5FF"
  aurora-lavender: "#C8A2FF"
  aurora-peach: "#FFB5A7"
  success: "#2EE59D"
  warning: "#FFB84D"
  light:
    primary: "#8231C2"
    on-primary: "#FFFFFF"
    primary-container: "#9D4EDD"
    on-primary-container: "#FFFDFF"
    secondary: "#B40066"
    on-secondary: "#FFFFFF"
    secondary-container: "#DC1A80"
    on-secondary-container: "#FFFBFF"
    tertiary: "#006673"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#008190"
    on-tertiary-container: "#FAFEFF"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FFF7FD"
    on-background: "#1F1A22"
    surface: "#FFF7FD"
    surface-container-low: "#FBF0FD"
    surface-container: "#F5EAF7"
    surface-container-high: "#F0E5F1"
    on-surface: "#1F1A22"
    on-surface-variant: "#4D4353"
    outline: "#7E7384"
    outline-variant: "#D0C2D5"
  dark:
    primary: "#E0B6FF"
    on-primary: "#4C007D"
    primary-container: "#9D4EDD"
    on-primary-container: "#FFFDFF"
    secondary: "#FFB0CB"
    on-secondary: "#640036"
    secondary-container: "#CF0176"
    on-secondary-container: "#FFE6EC"
    tertiary: "#00DAF3"
    on-tertiary: "#00363D"
    tertiary-container: "#008190"
    on-tertiary-container: "#FAFEFF"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#0B0D1A"
    on-background: "#F2ECF9"
    surface: "#0B0D1A"
    surface-container-lowest: "#080A14"
    surface-container-low: "#121528"
    surface-container: "#181C33"
    surface-container-high: "#202542"
    surface-container-highest: "#2A3052"
    on-surface: "#F2ECF9"
    on-surface-variant: "#B9B2CE"
    outline: "#7B7496"
    outline-variant: "#383D61"
```

## Typography

Menggunakan kombinasi **Outfit** (geometric modern untuk judul dan sapaan dengan gradien teks), **Hanken Grotesk** (bersih dan sangat terbaca di layar ponsel untuk isi pesan, pertanyaan kuis, dan deskripsi), serta **Source Code Pro** untuk angka waktu, PIN, dan statistik.

```yaml
typography:
  display-lg:
    fontFamily: "Outfit"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Outfit"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.3px
  headline-lg:
    fontFamily: "Outfit"
    fontSize: 34px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Outfit"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Outfit"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.1px
  title-lg:
    fontFamily: "Outfit"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Hanken Grotesk"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Hanken Grotesk"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 23px
    letterSpacing: 0px
  body-md:
    fontFamily: "Hanken Grotesk"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Outfit"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Hanken Grotesk"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Hanken Grotesk"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.2px
```

## Layout & Spacing

Aplikasi dirancang khusus untuk **layar ponsel portrait (9:16, 390px)** dengan *single-column fluid layout*, tanpa tata letak multi-kolom desktop.

- **Page Margin:** `20px` (`page-margin`) di sisi kiri-kanan agar kartu kaca memiliki ruang bernapas.
- **Bottom Nav Offset:** Pada halaman selain Splash dan Welcome, sediakan `padding-bottom` yang cukup agar konten tidak tertutup oleh *floating glass bottom navigation*.
- **Spacing Scale:** Berbasis kelipatan `4px` / `8px`.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 20px
```

## Elevation & Depth

Hierarki visual dibentuk melalui **Glassmorphism** dan **Neon Rim Glow**:
- **Frosted Glass Cards:** Latar semi-transparan (`bg-dark-surface-container/60`) dengan `backdrop-blur-xl` dan border tipis bercahaya (`border-dark-outline-variant/60` atau border gradien neon).
- **Ambient Aurora Orbs:** Lingkaran cahaya lembut (*soft blur*) di lapisan belakang yang memberi kedalaman ruang tanpa mengganggu keterbacaan teks.
- **Interactive Glow:** Kartu pilihan utama, tombol kirim, dan tab aktif memancarkan *ambient neon glow* halus saat ditekan atau aktif.

## Shapes

Sudut membulat yang lembut dan modern memperkuat kesan ramah, personal, dan futuristik.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 16px
  lg: 20px
  xl: 24px
  2xl: 28px
  full: 9999px
```

## Motion & Micro-interaction

Animasi dibuat halus, responsif, dan dreamy: transisi halaman (*slide/fade*), *floating orbs* yang bergerak lambat, efek *glow* & *scale* saat tombol ditekan, serta animasi *expand* saat membuka detail pesan di halaman Riwayat.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 320ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  surface-exit:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.4, 0, 1, 1)
  aurora-float:
    duration: 8000ms
    delay: 0ms
    timingFunction: ease-in-out
```

## Voice & Content Strategy

- **Tone of Voice:** Hangat, akrab, personal, dan playful namun tetap elegan (Bahasa Indonesia kasual yang rapi). Contoh: *"Hai, selamat datang di ruang Lian/Lily ✨"*, *"Belum ada pesan masuk... tunggu kejutan ✨"*.
- **Capitalisation:** Sentence case untuk deskripsi dan subteks; Title Case untuk nama halaman dan label aksi utama (*Kirim Pesan Anonim*, *Jawab Pertanyaan Tentang Lian/Lily*).
- **Privacy & Anonymity:** Pesan anonim tidak pernah meminta atau menampilkan nama pengirim. Riwayat inbox dirancang agar pemilik bisa membuka dan membaca ulang pesan berulang kali kapan saja.
- **Do's and Don'ts:**
  - **Do:** Gunakan latar gelap *deep navy/charcoal* dengan kartu kaca transparan dan gradien multi-hue (violet → pink-magenta → cyan-tosca).
  - **Don't:** Jangan gunakan layout desktop multi-kolom; jangan tampilkan bottom navigation di halaman Splash maupun halaman Welcome (decision screen).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
