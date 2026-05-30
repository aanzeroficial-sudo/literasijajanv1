# FinKita 🪙 - Aplikasi Literasi Keuangan Anak Sekolah Dasar

Aplikasi **FinKita** adalah media pembelajaran literasi keuangan (financial literacy) berbasis web *mobile-first* interaktif yang dirancang khusus untuk siswa Sekolah Dasar (SD) Kelas 3-6. Aplikasi ini dilengkapi dengan **Simulator HP Siswa** bergaya menyenangkan dan **Portal Monitoring Guru** yang responsif dan analitis secara real-time.

Aplikasi ini bersifat **serverless/offline-first** — dibangun murni dengan HTML5, CSS3, dan JavaScript ES6 murni, sehingga tidak membutuhkan instalasi dependensi (NPM/Node.js) ataupun server internet. Cukup buka satu file langsung di browser mana saja!

---

## 🚀 Cara Menjalankan Aplikasi
1. Buka folder projek di komputermu (`d:\Aprojek1`).
2. Cari file bernama `index.html`.
3. Klik dua kali (double click) file `index.html` untuk membukanya di browser favoritmu (Google Chrome, Microsoft Edge, Safari, atau Firefox).
4. **Selesai!** Aplikasi langsung siap digunakan.

---

## 🎨 Keunggulan Estetika & Fitur Premium ("Wow-Factor")

1.  **Desain Ramah Anak (Fredoka & Nunito)**: Antarmuka ramah anak dengan sudut bulat besar, tombol taktil 3D bouncer yang membal saat diklik, warna pastel cerah ceria, serta animasi celengan goyang dan koin berjatuhan yang interaktif.
2.  **Portal Guru Glassmorphism**: Dashboard modern semi-transparan yang bersih dan profesional dengan kartu statistika bercahaya dan visualisasi data yang rapi.
3.  **Web Audio API (Synthesizer Suara)**: Efek suara (klirik uang logam, ding jawaban benar, buzz jawaban salah) disintesis secara langsung lewat kode frekuensi audio browser tanpa perlu mengunduh file suara mp3 eksternal yang lambat.
4.  **Web Speech API (Pelafalan Rupiah)**: Saat anak mengetuk katalog uang pecahan kertas atau logam di modul Belajar Uang, browser akan langsung berbicara membacakan nama nominal tersebut dalam bahasa Indonesia (*"Satu ratus ribu rupiah kertas"*).
5.  **Interactive SVG Charts**: Grafik batang, tren garis tabungan, dan bagan donat rasio pengeluaran digambar secara dinamis dengan format vektor SVG responsif yang tidak pecah dan ter-update secara real-time.
6.  **Canvas Confetti Burst**: Sistem partikel warna-warni yang meledak dari kanvas ketika anak menyelesaikan kuis dengan nilai 100, mencapai target menabung, atau mendapatkan lencana baru.

---

## 🎮 Modul & Fitur Siswa (Tampilan Simulator Mobile)

*   **Pilihan Profil**: Di pojok kanan atas, anak bisa beralih masuk sebagai 6 data siswa berbeda (Andi, Budi, Cici, Dodi, Elly, Fani) atau membuat profil kustom mereka untuk melihat perubahan leaderboard secara langsung.
*   **Modul 1: Kenal Uang**
    *   **Belajar Uang**: Ensiklopedia interaktif 7 uang kertas Rupiah (Rp1.000 - Rp100.000) dan 4 koin (Rp100 - Rp1.000) yang bisa dibalik secara 3D untuk melihat deskripsi detailnya dan disuarakan.
    *   **Kuis Rupiah**: 5 pertanyaan seru tentang nominal uang dan perhitungan kembalian sederhana dengan timer 15 detik. Jika nilai 100/100, berhadiah **Lencana Master Rupiah**!
*   **Modul 2: Belanja Pintar**
    *   **Sortir Kebutuhan vs Keinginan**: Permainan mengelompokkan barang belanjaan sehari-hari ke dalam dua keranjang (backpack & toybox) untuk melatih prioritas belanja.
    *   **Kasir Cilik**: Skenario transaksi belanja riil di mana anak menghitung total bill belanja dan mengetik nominal uang kembalian yang harus diberikan kepada pelanggan. Berhadiah **Lencana Kasir Cilik**.
    *   **Buku Keinginan & Unggah Foto**: Anak dapat memfoto/mengunggah gambar barang keinginan mereka di dunia nyata, memasukkan harga, dan melabelinya sebagai "Kebutuhan" atau "Keinginan" untuk dievaluasi oleh Guru.
*   **Modul 3: Kelola Uangku**
    *   **Celengan Babi**: Set target tabungan (misal: "Buku Cerita Baru") lalu ketuk babi celengan secara interaktif untuk memasukkan sisa uang saku harian Rp5.000. Babi akan bergoyang dan koin berjatuhan secara magis!
    *   **Jurnal Kas Harian**: Catat pemasukan (uang saku, hadiah) atau pengeluaran (jajan, alat tulis) dengan ikon visual yang menarik.
*   **Papan Peringkat (Leaderboard)**: Podium 3D interaktif yang menempatkan anak berdasarkan total perolehan XP kelas mereka.
*   **Lemari Lencana (Badge Shelf)**: Ruangan khusus untuk melihat 5 piala lencana yang berhasil dibuka (Master Rupiah, Detektif Belanja, Kasir Cilik, Penyelamat Uang, Bintang Finansial).

---

## 👩‍🏫 Portal & Fitur Monitoring Guru (Tampilan Widescreen)

*   **Dashboard Ikhtisar**:
    *   Statistik akumulatif: Total XP kelas, Rerata Kuis, Total Uang di Celengan, dan Persentase Kelulusan Modul.
    *   **Live Activity Feed**: Aliran log aktivitas siswa secara real-time yang ter-update otomatis (misal: *"Andi Wijaya baru saja menabung Rp5.000 untuk Tas Sekolah Baru!"*).
    *   Grafik analisis SVG kelas interaktif.
*   **Progres Belajar Siswa**: Tabel nilai, poin XP, kemajuan modul individu, dan tombol **"Beralih Profil"** sekali klik yang memungkinkan Guru langsung masuk ke visual siswa terpilih.
*   **Review Foto Unggahan**: Galeri kurasi foto keinginan belanja anak. Guru dapat melihat foto yang diunggah siswa beserta klasifikasi mereka, lalu menekan tombol **"Setujui"** untuk memberi reward instan **+150 XP** dan mengesahkan barang impian siswa.
*   **Buku Kas Konsolidasi**: Audit menyeluruh terhadap seluruh catatan saku harian kelas untuk memantau perilaku pengeluaran jajan anak.
*   **Ekspor Laporan**:
    *   **Laporan Excel (CSV)**: Lembar laporan terstruktur lengkap yang kompatibel langsung dengan Microsoft Excel.
    *   **Laporan PDF Cetak**: Menggunakan stylesheet `@media print` khusus yang menyembunyikan panel monitor screen dan mencetak halaman laporan akademik formal, lengkap dengan tanda tangan guru yang siap ditandatangani.

---

## 📁 Struktur Berkas Projek

*   📄 `index.html` — Kerangka dasar halaman terpadu (SPA), modal kustom, dan kerangka print PDF.
*   📄 `style.css` — Mengatur seluruh desain sistem UI pastel anak, mode dashboard guru, efek membal 3D, animasi, dan layout printer.
*   📄 `data.js` — Database inisial lokal berisi data awal 6 profil siswa lengkap dengan riwayat ledger, nilai kuis, dan lencana.
*   📄 `app.js` — Logika sistem aplikasi, engine suara, confetti, navigasi, game sortir, kasir cilik, grafik SVG, simulasi classroom live, dan ekspor.

---
*Dibuat dengan penuh dedikasi oleh tim Antigravity dari Google DeepMind.*
