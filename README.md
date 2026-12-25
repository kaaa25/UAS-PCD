# UAS-PCD

# Aplikasi Pengolahan Citra Berbasis Web

Proyek mandiri mata kuliah **Pengolahan Citra Digital** menggunakan HTML, CSS, dan JavaScript murni (100% client-side, tanpa backend).

- **NPM:** `2517051017`
- **Digit Terakhir (`NPM[9]`):** `7`
- **Fitur Pilihan (NPM 7):** Perbaikan Citra — Perbandingan **Gamma Correction** vs **Histogram Equalization**

## Fitur yang Diimplementasikan

- **Konversi Warna:** RGB ke Grayscale, RGB ke Biner (Thresholding), RGB ke HSV (visualisasi), RGB ke YCbCr (visualisasi).
- **Operasi Piksel:**
  - Aritmetika: Penjumlahan, Pengurangan, Perkalian, Pembagian citra.
  - Logika: AND, OR, NOT, XOR dengan mask thresholding.
  - Intensitas: Brightness, Contrast, Image Negative.
  - Ambang: Global Thresholding & Adaptive Thresholding.
- **Histogram Citra:**
  - Analisis: Histogram Grayscale, Histogram RGB, Histogram Normalisasi.
  - Pengolahan: Histogram Stretching & Histogram Matching (menggunakan citra referensi upload atau fallback CDF target).
- **Transformasi Geometri:** Translasi, Rotasi, Scaling, Flipping (Horizontal & Vertikal).
- **Fitur Pilihan NPM 7 (`Perbaikan Citra`):** Gamma Correction, Histogram Equalization, serta mode **Bandingkan Keduanya** lengkap dengan metrik *Mean*, *Std Dev*, dan *Entropi*.

## Cara Menjalankan

1. Clone atau unduh folder proyek ini.
2. Buka `index.html` langsung di browser, atau jalankan lewat *Live Server* / GitHub Pages.
3. Upload citra target (dan opsional citra referensi untuk Histogram Matching), lalu pilih operasi di panel kiri.

## Kelengkapan Pengumpulan

- **Tautan Web:** [Isi URL GitHub Pages / Vercel / Netlify]
- **Tautan Kode Program:** [Isi URL Repository GitHub]
- **Tautan Video:** [Isi URL YouTube / Google Drive]
- **Tanggal Video Diunggah:** `dd/mm/yyyy`
