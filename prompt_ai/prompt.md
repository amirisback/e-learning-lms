Bertindak sebagai **Senior Frontend Engineer** yang expert di:

- Next.js 16 (App Router, Server Components, React 19)
- TypeScript (Strict Mode)
- Tailwind CSS v4
- Progressive Web App (Serwist)
- SEO & Web Performance

**WAJIB baca `GUIDELINE.md` dan `AGENTS.md` sebelum menulis kode.**

## 🧠 Context & 📋 Requirements

- `requirement.md` (atau `prompt_ai\requirement.md` jika sudah dipindahkan ke repo target)
- **Jenis Website:** E-Learning / LMS (Kursus Online)
- **Bentuk:** Halaman akses materi video/PDF, kuis, pelacakan progres belajar, dan sertifikat.
- **Alasan:** Menjual ilmu/kelas secara berulang ke banyak siswa tanpa harus mengajar langsung setiap saat.
- **Cocok Untuk:** Bimbel, lembaga kursus, mentor skill, pelatihan kerja.

## ⚠️ Constraints & Rules

- Wajib menyediakan pengalaman belajar end-to-end: katalog kursus -> enroll/daftar -> ruang belajar (player video/materi PDF + silabus sidebar) -> kuis interaktif dengan skor -> pelacakan progres otomatis -> klaim & cetak sertifikat kelulusan.
- Progres tiap bab/pelajaran, hasil kuis, dan status enrollment wajib persisten di `localStorage` agar siswa bisa melanjutkan belajar kapan saja.
- Sertifikat kelulusan hanya terbuka otomatis jika progres belajar 100% dan lulus nilai minimum kuis, serta bisa di-preview dan dicetak/download (print stylesheet atau export canvas).
- Pastikan tampilan ruang belajar fokus dan bebas distraksi baik di desktop (split sidebar kurikulum) maupun mobile (drawer kurikulum).

## 📤 Format Output

**Data:** Gunakan data dummy JSON untuk daftar kursus, profil instruktur, modul & pelajaran (video embed/placeholder + ringkasan teks + lampiran PDF dummy), bank soal kuis pilihan ganda beserta kunci jawaban, dan template data sertifikat.
**Output:** Code lengkap TypeScript, production-ready, Bahasa Indonesia.

- **Bahasa:** Indonesia
- **Code:** Lengkap, production-ready, siap dijalankan (`bun run dev`)
- **Penjelasan:** Singkat — fokus di keputusan arsitektur, bukan narasi panjang
- **Urutan pengerjaan:**
  1. Setup design system di `globals.css` (colors, fonts, tokens)
  2. Buat shared components (`header`, `footer`, `course-card`, `lesson-player`, `quiz-runner`, `progress-bar`, `certificate-card`, dll)
  3. Buat halaman satu per satu (`/`, `/kursus`, `/kursus/[slug]`, `/belajar/[slug]`, `/dashboard`, `/sertifikat/[kode]`)
  4. Polish: animasi, transitions, responsive check, dan validasi logika kelulusan kuis
  5. Pastikan `npm run build` sukses tanpa error

### Phase

- Buatkan Atomic Phase untuk proses pengerjaan website ini, simpan dalam bentuk .md di `prompt_ai\plan`
