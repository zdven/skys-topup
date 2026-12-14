# Skyzo Store

Website top-up Skyzo Store dengan halaman Home, Pesan, dan Transaksi serta checkout bertahap.

## Jalankan di Termux

```bash
pkg install nodejs-lts -y
npx --yes http-server public -p 3000 -a 0.0.0.0
```

Buka `http://localhost:3000` pada browser di perangkat yang sama.

## Fitur

- Navigasi halaman Home, Pesan, dan Transaksi melalui bottom navigation.
- Alur pemesanan bertahap: game, region, data akun, produk, pembayaran, dan konfirmasi.
- Harga produk mengikuti region dan pilihan produk.
- Bukti transfer dikompres di perangkat dan dapat dibagikan bersama caption melalui Android Sharesheet pada browser HTTPS/localhost yang mendukung Web Share API.
- Riwayat transaksi disimpan di localStorage browser pada perangkat pengguna. Ini bukan database bersama dan tidak tersinkron ke admin.
- QR yang tersedia di aset project ini adalah QR SkyzoStoreMy untuk Malaysia. Untuk region Indonesia, pengguna diarahkan menghubungi admin karena QR Indonesia belum tersedia dalam aset project.

## Deploy ke Vercel

1. Push isi project ke GitHub.
2. Import repository ke Vercel.
3. Framework preset: Other.
4. Build command: `npm run build`.
5. Output directory: `public`.
6. Deploy.

## Pengaturan

- Nomor WhatsApp admin: konstanta `WA` di `public/app.js`.
- Harga produk: objek `PRICES` di `public/app.js`.
- QR pembayaran Malaysia: `public/img/qr.png`.
- Logo, banner, dan gambar lain: folder `public/img/`.

Catatan: konfirmasi pesanan dikirim ke WhatsApp admin. Website statis ini tidak memverifikasi pembayaran otomatis dan tidak menyimpan transaksi ke server.
