# Petualangan Skala: Peta & Denah v2 (frontend + backend penilaian + Gemini)

Website belajar skala dengan evaluasi *mathematical literacy* (4 indikator, 4 soal, skor maks 24). Penilaian, rubrik, dan kunci jawaban berjalan **di server**; Gemini membantu menganalisis jawaban lewat **backend proxy**. Tidak ada dependensi npm (hanya Node.js bawaan).

## Menjalankan di VS Code
1. Pasang **Node.js ≥ 20** (`node -v`). Buka folder ini di VS Code → Terminal baru.
2. (Opsional, untuk Gemini) `cp .env.example .env` lalu isi `GEMINI_API_KEY` (lihat bawah).
3. `npm start` → buka **http://localhost:3000** (jangan buka `public/index.html` langsung: soal & penilaian butuh server).
4. Tes otomatis: `npm test`. Uji Gemini asli: `npm run test:live` (perlu API key + internet).
Tanpa API key aplikasi tetap jalan; skor memakai rubrik saja dan layar hasil menyatakan Gemini nonaktif.

## Mengaktifkan Gemini API
1. Buat API key di Google AI Studio (https://aistudio.google.com/apikey).
2. Taruh di `.env` (`GEMINI_API_KEY=...`). `.env` ada di `.gitignore`; **jangan dikumpulkan/di-commit**. Model default `gemini-2.5-flash` (ubah via `GEMINI_MODEL`).
3. `npm start` → konsol menulis `Gemini: AKTIF`. Verifikasi dengan `npm run test:live`.
Untuk deployment: set variabel yang sama di environment hosting (Render, Railway, Cloud Run, dsb.), bukan di file.

**Mengapa Express/Node, bukan Supabase Edge Function?** Proyek belum memakai Supabase (`SUPA` di frontend kosong), jadi backend Node murni dipilih: berjalan lokal di VS Code, mudah diperiksa, tanpa akun tambahan. Jika nanti memakai Supabase, `server/grader.js` + `server/gemini.js` dapat dipindah ke Edge Function dan secret disimpan lewat `supabase secrets set GEMINI_API_KEY=...`.

## Struktur folder
| File | Fungsi |
|---|---|
| `public/index.html` | Frontend (desain, musik, animasi, materi, simulasi tidak diubah). Hanya memanggil `/api/*`; tidak memuat rubrik/kunci/API key. |
| `server/server.js` | Server HTTP: sajikan frontend, endpoint API, batas ukuran body, rate limit, validasi input. |
| `server/rubric.js` | **Rubrik, kisi-kisi, kunci, bobot tahap, generator soal pretest/posttest/latihan, mesin skor, validator keluaran AI.** |
| `server/grader.js` | Orkestrasi: skor rubrik → (jika perlu) Gemini → validasi → total dihitung kode. |
| `server/gemini.js` | Klien Gemini REST untuk analisis penilaian; key dibaca hanya dari `process.env`. |
| `server/tutor.js` | Tutor percakapan Gemini; membimbing siswa bertahap dan menggunakan key dari backend. |
| `tests/` | Uji otomatis (`node:test`): rubrik, skor parsial, metode alternatif, validasi AI, API, koneksi Gemini sukses/gagal (server Gemini tiruan). |
| `scripts/live-check.js` | Uji koneksi nyata ke Gemini. |
| `docs/PRETEST_POSTTEST.md` | Dokumentasi perbedaan soal pretest vs posttest. |
| `.env.example`, `.gitignore`, `package.json` | Konfigurasi (tanpa rahasia), pengabaian file sensitif, skrip & versi Node. |

## API
`GET /api/test/{pre|post}` (soal & kolom isian saja) · `POST /api/test/{pre|post}/grade` (4 jawaban → skor, tahap, umpan balik, pembahasan) · `GET /api/practice/{MR|FM|EM|IE}` & `POST .../grade` (latihan) · `GET /api/health` · `POST /api/chat` (riwayat pesan → balasan Tutor AI).

## Tutor AI
- Tombol Tutor AI mengirim percakapan ke `POST /api/chat`.
- Server memvalidasi riwayat pesan, lalu memanggil Gemini dari backend. API key tidak pernah dikirim ke browser.
- Tutor diarahkan memberi petunjuk bertahap untuk materi skala peta dan denah, memakai bahasa sederhana, dan memperhatikan beban kognitif.
- Ketersediaan Tutor AI dapat diperiksa melalui properti `tutor` pada `GET /api/health`. Endpoint akan memberi status 503 jika API key belum dikonfigurasi dan 502 jika panggilan Gemini gagal.

## Cara kerja penilaian
- Bobot tetap dari dokumen: Soal1 1-2-1-1-1, Soal2 1×6, Soal3 1-2-2-1, Soal4 1×6; maks 6/soal, 24 total. Tiap tahap dinilai sekali; kesalahan satu tahap tidak menghapus tahap lain (skor parsial).
- Mesin aturan memeriksa angka/satuan/rumus/kesimpulan; angka dikonversi dengan satuan yang dipilih siswa. Kolom "Langkah/cara pengerjaan" memungkinkan metode lain: tahap diakui bila kolom tahap kosong dan langkah tertulis memuat nilai setara.
- Gemini menerima soal, rubrik, kunci, dan jawaban siswa, lalu mengembalikan JSON per tahap. **Kode memvalidasi**: AI hanya boleh *menambah* kredit dengan kutipan bukti yang benar-benar ada di jawaban siswa; skor tidak boleh melebihi bobot; tahap ganda/format salah menolak seluruh hasil AI; AI tidak yakin (`low`/tidak terbaca), mencoba menurunkan skor, atau gagal/timeout ⇒ status **⏳ perlu diperiksa** (skor sementara dari rubrik). Gemini tidak dipanggil untuk jawaban kosong atau sudah penuh.
- Total dihitung oleh kode (`tally`), dibatasi 6 per soal dan 24 total.

## Keterbatasan yang diketahui
- Latihan 10 soal pilihan ganda dan 4 pertanyaan eksplorasi simulasi masih memakai kunci di frontend (pembelajaran tanpa nilai, bukan rubrik literasi).
- Frontend belum diuji otomatis di browser (hanya sintaks & API). Integrasi Gemini **asli** belum diuji tanpa key/jaringan; yang teruji adalah kontrak API terhadap server tiruan.
- Penyimpanan hasil: `localStorage` perangkat; pengiriman ke Supabase (opsional, `SUPA` di `index.html`) tidak diubah dan belum diuji.
- Rate limit disimpan di memori proses. Kesetaraan pretest–posttest belum divalidasi empiris.
