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

Permainan lintas perangkat memakai koneksi langsung WebRTC tanpa database. Buka situs melalui HTTPS GitHub Pages, lalu pasangkan setiap perangkat dengan bertukar kode undangan dan jawaban di panel **Ruang tim lintas perangkat**. Koneksi langsung bergantung pada kebijakan jaringan yang digunakan.
