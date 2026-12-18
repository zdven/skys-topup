# Skyzo Store

## Jalankan lokal di Termux
1. Ekstrak ZIP ke folder `~/skyzo-store`.
2. Jalankan `npx --yes http-server public -p 3000 -a 0.0.0.0`.
3. Di HP yang sama, buka `http://localhost:3000` (bukan alamat IP LAN) agar fitur berbagi Android tersedia.

## Kirim pesanan melalui WhatsApp
- Pilih bukti transfer. Gambar dicuba untuk dikompres pada perangkat; jika format tidak dapat diproses browser, file asal tetap digunakan untuk percubaan share. Tiada had 10MB buatan website.
- Tekan Buy Sekarang, lalu `Kirim Foto + Caption`, pilih WhatsApp, kemudian pilih chat admin. Foto dan format pesanan dibagikan bersama melalui menu berbagi Android jika browser dan WhatsApp mendukung jenis file tersebut.
- Tombol `Buka WhatsApp Admin (teks saja)` hanya membuka chat dengan teks. Link `wa.me` tidak dapat melampirkan foto.
- Untuk akses dari perangkat lain, gunakan website HTTPS. Web Share API tidak tersedia pada alamat IP lokal melalui HTTP biasa.
- Ukuran tidak bisa benar-benar tanpa batas: memori perangkat, kemampuan browser membaca format gambar, dan batas WhatsApp tetap berlaku.

## Deploy ke Vercel
1. Upload isi folder project ke repository GitHub.
2. Import repository di Vercel dan deploy sebagai project static/Other.
3. Tidak perlu konfigurasi Blob untuk mengirim foto melalui WhatsApp; foto dibagikan langsung dari perangkat.

## Edit
- Harga dan nomor WhatsApp: bagian atas `public/app.js`.
- QR pembayaran: `public/img/qr.png`.


## Navigasi halaman
Website mempertahankan konten dan gaya Skyzo Store yang sudah ada. Navigasi bawah memisahkan Home, Pesan, dan Transaksi tanpa mengubah desain produk/form utama.
