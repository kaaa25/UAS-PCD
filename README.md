# UAS-PCD

# Aplikasi Pengolahan Citra Berbasis Web

Proyek mandiri mata kuliah **Pengolahan Citra Digital** menggunakan HTML, CSS, dan JavaScript murni (100% client-side, tanpa backend).

- **NPM:** `2517051017`
- **Digit Terakhir (`NPM`):** `7`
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
