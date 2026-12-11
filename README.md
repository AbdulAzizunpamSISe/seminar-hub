# SeminarHub — Sistem Informasi Pendaftaran Seminar dan Webinar

- **Nama:** Abdul Aziz
- **NIM:** 241091700067
- **Nomor Absensi:** 01
- **Tema Proyek:** Website Sistem Informasi Pendaftaran Seminar dan Webinar

## Deskripsi & Tujuan
Website ini membantu calon peserta melihat jadwal seminar dan webinar, informasi narasumber, lokasi/format acara, kuota/status ketersediaan, serta melakukan simulasi pendaftaran peserta secara interaktif tanpa memerlukan server database.

## Fitur Utama
1. Halaman utama informatif dengan navigasi responsif (`header`, `nav`, `main`, `section`, `article`, `footer`).
2. Pengambilan jadwal seminar & webinar dari `data/seminars.json` menggunakan jQuery AJAX tanpa *reload* halaman.
3. Filter status jadwal (`Semua Jadwal`, `Tersedia`, `Hampir Penuh`, `Penuh`) dan tombol pilih agenda otomatis.
4. Formulir pendaftaran dengan validasi input (nama, format email, nomor telepon, agenda, mode kehadiran) serta pesan kesalahan/keberhasilan.
5. Pengelolaan data peserta menggunakan `Array`, perulangan (`for`, `forEach` dengan `break`/`continue`), `localStorage`, pencarian peserta, hapus satu data, dan hapus semua data.

## Teknologi yang Digunakan
- HTML5 Semantik
- CSS3 (Flexbox, Grid, Media Queries)
- JavaScript (ES6+, DOM, Event Handling, `localStorage`)
- jQuery (`$.ajax`, selector, manipulasi konten, efek tampilan, event dinamis `.on()`)
- JSON & AJAX

## Struktur Folder
- `index.html`
- `css/style.css`
- `js/app.js`
- `data/seminars.json`
- `README.md`

## Petunjuk Menjalankan Website
1. Clone atau unduh repository ini.
2. Jalankan menggunakan **Live Server** (VS Code) atau server lokal (`npx serve` / `python -m http.server`) agar permintaan AJAX ke `data/seminars.json` berjalan lancar.
3. Buka tautan lokal di browser pada tampilan desktop maupun mode responsif smartphone.

## Dokumentasi & Tautan
- **Link Live Demo (GitHub Pages):** *(isi tautan setelah di-publish)*
- **Link Video Tutorial:** *(isi tautan Google Drive / YouTube Unlisted dengan akses publik)*
- **Screenshot:** *(tambahkan gambar tampilan desktop & mobile)*