# Sistem Reproduksi Manusia

Media pembelajaran interaktif berbahasa Indonesia dan Inggris. Berisi materi organ reproduksi, kuis, tugas kelompok, arena kuis estafet, timer, serta refleksi.

## Jalankan lokal

Buka `index.html` di browser. Kuis dan permainan satu perangkat bisa digunakan langsung.

## Terbitkan dengan GitHub Pages

Workflow pada `.github/workflows/deploy-pages.yml` akan menerbitkan situs secara otomatis ke GitHub Pages setiap kali ada perubahan yang didorong ke branch `main`.

Setelah repo dibuat dan workflow selesai:

1. Buka **Settings → Pages** di repo.
2. Pastikan sumber publikasi menggunakan **GitHub Actions**.
3. Alamat situs akan muncul di bagian Pages setelah deployment berhasil.

Permainan lintas perangkat memakai PeerJS untuk membuka sambungan WebRTC. Host membuat satu ruang, lalu membagikan link khusus Tim A dan Tim B lewat WhatsApp atau fitur berbagi di HP. Tamu cukup membuka link dan menekan **Gabung**. Server PeerJS hanya membantu menemukan perangkat saat sambungan dibuat; skor dan jawaban berjalan langsung antarperangkat tanpa database. Host perlu menjaga halaman tetap terbuka. Jaringan tertentu dapat membatasi koneksi langsung.
