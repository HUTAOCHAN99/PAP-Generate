# Tes PAP Gemini

1. `npm install`
2. `cp .env.local.example .env.local`, lalu isi `GEMINI_API_KEY`
3. `npm run dev`, buka http://127.0.0.1:3000

- Klik "Cek API key" dulu. Kalau ini berhasil tapi gambar gagal (429/403), biasanya billing belum aktif.
- Kalau error 404 model, ganti `GEMINI_IMAGE_MODEL` / `GEMINI_TEXT_MODEL` di `.env.local`.
- Di Termux, kalau `npm run dev` gagal soal SWC/Turbopack, coba `npx next dev --webpack -H 127.0.0.1`.
