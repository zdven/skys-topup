# Skyzo Store

Website topup diamond Mobile Legends & Free Fire.

## Yang sudah diperbaiki (Fix Total v4)

- Navigasi bawah (Home / Pesan / Transaksi) ditambahkan
- Klik logo brand kembali ke Home
- Splash logo & brand punya fallback jika gambar gagal load
- Padding aman untuk bottom nav (termasuk notch iPhone)
- Handler navigasi lebih stabil

## Deploy ke Vercel (PENTING)

Deploy **seluruh isi folder project**, jangan hanya file HTML.

1. Buat repo GitHub baru, upload **semua** file dari ZIP ini (termasuk folder `public/img/` lengkap).
2. Di Vercel → Import Project → pilih repo.
3. Settings:
   - **Framework Preset**: Other
   - **Build Command**: `node build.js`
   - **Output Directory**: `public`
4. Deploy.

Pastikan file berikut ikut ter-upload (jika 404 di browser = belum di-upload):

- `public/img/logo.png`
- `public/img/brand.png`
- `public/img/hero.jpg`
- `public/img/ml.png` / `ff.png`
- `public/img/qr.png`
- `public/img/chibi.png`
- `public/style.css` / `pages.css`

## Jalankan lokal

```bash
npx --yes http-server public -p 3000 -a 0.0.0.0
```

Buka `http://localhost:3000`.

## Edit konten

- Harga & nomor WhatsApp → bagian atas script di `public/index.html` (atau `public/app.js`)
- QR pembayaran → ganti `public/img/qr.png`
- Logo splash → `public/img/logo.png`
- Brand header → `public/img/brand.png`

## Domain

Canonical & Open Graph sudah mengarah ke:
`https://skys.topup.zdv.web.id/`
