# Atomic Phase Plan — KelasMaju Akademi (E-Learning / LMS)

> Repository: `e-learning-lms` | Stack: Next.js 16.5.1 (App Router), React 19, TypeScript Strict, Tailwind CSS v4, Serwist PWA

## Phase 1: Baseline Audit, Cleanup & Brand Configuration
- [x] Baca `prompt_ai/prompt.md`, `prompt_ai/requirement.md`, `GUIDELINE.md`, dan `AGENTS.md`.
- [ ] Hapus rute demo `src/app/demo-encryption/`.
- [ ] Perbarui `e2e/app.test.ts` (hapus import & test `demo-encryption`, sesuaikan `manifestData.name` menjadi `"KelasMaju Akademi"`).
- [ ] Perbarui `playwright/app.browser.ts` agar menguji rute LMS utama (`/`, `/kursus`, 404).
- [ ] Perbarui `.env`, `src/app/manifest.ts`, `src/app/sitemap.ts`, `src/lib/seo.ts`, dan `next.config.ts` (safe SVG config untuk `next/image`).

## Phase 2: Design System, i18n Dictionaries & Visual Assets
- [ ] Konfigurasi design tokens EdTech Sapphire Blue & Teal + Success Emerald + Focus Canvas (Light & Dark) serta `@media print` untuk sertifikat di `src/app/globals.css`.
- [ ] Sinkronkan `src/dictionaries/id.json` dan `src/dictionaries/en.json` dengan seluruh key existing + domain LMS (struktur key identik 100%).
- [ ] Buat custom inline SVG icons di `src/app/_components/icons.tsx` (zero external package).
- [ ] Buat ilustrasi SVG orisinal di `public/images/` (hero workspace, 6 cover kursus, 4 avatar mentor) untuk dirender via `next/image`.

## Phase 3: Domain Types, Dummy Data, Pure Logic & Persistence
- [ ] Definisikan tipe TypeScript strict di `src/types/lms.ts`.
- [ ] Buat data dummy JSON di `src/data/` (`categories.json`, `instructors.json`, `courses.json`, `testimonials.json`, `demo-certificate.json`).
- [ ] Buat helper murni di `src/lib/lms.ts` (penilaian kuis, batas lulus 75%, progres kelas, kelayakan sertifikat, filter katalog, navigasi materi).
- [ ] Buat wrapper `localStorage` SSR-safe di `src/lib/lms-storage.ts` dan generator blob PDF nyata tanpa dependency di `src/lib/pdf-generator.ts`.
- [ ] Tulis unit tests di `src/lib/__tests__/lms.test.ts`.

## Phase 4: Shared UI Components
- [ ] `site-header.tsx` (tanpa menampilkan `ThemeSwitcher` / `LanguageSwitcher` secara default).
- [ ] `site-footer.tsx`.
- [ ] `progress-bar.tsx`.
- [ ] `course-card.tsx`.
- [ ] `certificate-card.tsx` (print-friendly & verifikasi badge).

## Phase 5: App Pages & Interactive Learning Experience
- [ ] `/` — Homepage (hero, kategori, kursus populer, keunggulan, mentor, testimoni, CTA).
- [ ] `/kursus` — Katalog kursus dengan filter kategori, level, harga, pengurutan, dan pencarian instan.
- [ ] `/kursus/[slug]` — Detail kursus, silabus per modul, profil mentor, ulasan, dan tombol enroll ke `localStorage`.
- [ ] `/belajar/[slug]` — Distraction-free Course Player (desktop split sidebar + mobile drawer, video player simulasi, bacaan & unduh PDF blob, tandai selesai & lanjut, kuis interaktif dengan timer opsional, penilaian otomatis, pembahasan, & unlock sertifikat).
- [ ] `/dashboard` — Dashboard siswa (edit nama untuk sertifikat, kelas diikuti + resume learning, progres %, riwayat kuis, daftar sertifikat).
- [ ] `/sertifikat/[kode]` — Preview & cetak/PDF sertifikat resmi + contoh demo `/sertifikat/KMJ-DEMO-2026`.

## Phase 6: Verification, Build & Deployment
- [ ] Jalankan `bun run format`, `bun run typecheck`, `bun run lint`, `bun test`, dan `bun run build`.
- [ ] Commit bersih & push ke `origin master`.
