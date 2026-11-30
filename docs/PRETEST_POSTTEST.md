# Perbedaan Pretest dan Posttest

Pretest = 4 soal persis dari dokumen Word (`3F_Sasa_Nursaadah.docx`). Posttest = bentuk paralel: **indikator, jumlah dan bobot tahap, struktur kesalahan, serta jenis konversi satuan sama**; hanya konteks dan angka yang berbeda. Rubrik (`server/rubric.js`) memakai generator soal yang sama untuk keduanya, sehingga bobot otomatis identik (diuji di `tests/grader.test.js`).

| Soal / Indikator | Bobot tahap | Pretest (dokumen) | Posttest (paralel) |
|---|---|---|---|
| 1 Mathematical Reasoning – membandingkan 2 rute | 1-2-1-1-1 = 6 | Rani, 1:25.000, A 5,6 cm / B 4,8 cm → 1,4 km vs 1,2 km, pilih B | Bima, 1:20.000, P 6,5 cm / Q 7,2 cm → 1,3 km vs 1,44 km, pilih P |
| 2 Formulating Situations – denah | 1×6 = 6 | 5 m × 4 m, 1:100 → 5 cm × 4 cm | 9 m × 6 m, 1:150 → 6 cm × 4 cm |
| 3 Employing Concepts/Procedures – jarak ke km | 1-2-2-1 = 6 | 7,2 cm, 1:50.000 → 360.000 cm = 3,6 km | 6,4 cm, 1:75.000 → 480.000 cm = 4,8 km |
| 4 Interpreting/Evaluating – periksa hasil orang lain | 1×6 = 6 | Dina: 3 cm, 1:100.000, klaim 300 m → benar 3.000 m = 3 km (salah ×10) | Eko: 6 cm, 1:25.000, klaim 150 m → benar 1.500 m = 1,5 km (salah ×10) |

Total maksimal tetap 24 (4 × 6). Posisi jawaban benar pada Soal 1 sengaja berbeda (pretest: rute kedua; posttest: rute pertama) agar siswa tidak menghafal pola.

**Batasan:** kesetaraan di atas bersifat struktural (indikator, bobot, operasi). Kesetaraan tingkat kesulitan secara empiris belum diuji pada siswa; sebaiknya divalidasi guru/ahli (mis. uji coba terbatas).
