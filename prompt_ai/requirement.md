## 🧠 Context

- **Nama Website:** Diserahkan ke AI (sesuai contoh bimbel / lembaga kursus / mentor skill / pelatihan kerja)
- **Jenis Website:** E-Learning / LMS (Kursus Online)
- **Bentuk:** Halaman akses materi video/PDF, kuis, pelacakan progres belajar, dan sertifikat.
- **Alasan:** Menjual ilmu/kelas secara berulang ke banyak siswa tanpa harus mengajar langsung setiap saat.
- **Cocok Untuk:** Bimbel, lembaga kursus, mentor skill, pelatihan kerja.
- **Objective:** Membangun platform E-Learning / LMS (Kursus Online) lengkap dengan akses materi video & PDF, kuis evaluasi otomatis, pelacakan progres belajar per siswa, dan penerbitan sertifikat kelulusan digital.
- **Project Base:** Repository ini (`Init-nextjs-app`) — sudah ter-setup dengan Next.js 16, Tailwind CSS v4, TypeScript strict, Serwist PWA
- **Target Audience:** Pelajar, pencari kerja, profesional yang ingin upskilling, dan peserta pelatihan mandiri (self-paced learning).
- **Tujuan Bisnis:** Memungkinkan pengajar/lembaga menjual materi kelas secara berulang dan skalabel ke banyak siswa tanpa harus mengajar langsung setiap saat.

## 📋 Requirements

### Halaman yang dibutuhkan

1. **Homepage** (`/`) — Hero platform kursus, kategori keahlian, kursus terpopuler, keunggulan metode belajar mandiri, profil mentor, dan testimoni alumni.
2. **Katalog Kursus** (`/kursus`) — Daftar kelas dengan filter kategori, level (Pemula/Menengah/Mahir), harga (Gratis/Berbayar), dan pencarian.
3. **Detail Kursus** (`/kursus/[slug]`) — Preview silabus/kurikulum per modul, target pembelajaran, profil mentor, ulasan, harga, dan tombol "Mulai Belajar / Daftar Kelas".
4. **Ruang Belajar (Course Player)** (`/belajar/[slug]`) — Area pemutar video materi, tab ringkasan & unduh modul PDF, tombol tandai selesai, navigasi modul/bab, dan modul Kuis interaktif.
5. **Dashboard Siswa** (`/dashboard`) — Daftar kelas yang sedang diikuti, persentase progres belajar masing-masing kelas, riwayat skor kuis, dan daftar sertifikat yang diraih.
6. **Halaman Sertifikat** (`/sertifikat/[kode]`) — Tampilan sertifikat kelulusan resmi (nama siswa, nama kursus, tanggal lulus, ID verifikasi) dengan tombol cetak/unduh.

### Fitur Utama
- [ ] Ruang belajar dengan pemutar materi video, bacaan ringkas, dan tautan unduh modul PDF
- [ ] Kuis interaktif (pilihan ganda, timer opsional, penilaian otomatis, pembahasan, dan batas lulus)
- [ ] Pelacakan progres belajar per materi & persentase penyelesaian kelas (persisten di `localStorage`)
- [ ] Generator & halaman preview sertifikat kelulusan otomatis setelah menyelesaikan materi & kuis
- [ ] Dashboard siswa untuk melanjutkan materi terakhir yang dipelajari (resume learning)

### Desain & UI

- **Style:** Modern EdTech Clean & Focus-Oriented — Serahkan ke AI sesuaikan dengan Thema Website
- **Color Palette:** Cerah profesional yang mendukung fokus belajar jangka panjang — Serahkan ke AI sesuaikan dengan Thema Website
- **Typography:** Gunakan Geist (sudah setup) atau font lain dari Google Fonts
- **Layout:** Mobile-first, responsive (split-view di desktop, collapsible syllabus di mobile)
- **Dark Mode:** Wajib support

### Referensi Web
- Platform LMS modern dengan navigasi kurikulum rapi, pengalaman belajar bebas distraksi, dan visualisasi progres yang memotivasi siswa.
