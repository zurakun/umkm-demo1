# Cireng Isi by Anggel: arah desain situs demo

Dibaca sebagai: situs UMKM jajanan sore untuk warga Rancapanggung, Cililin, dan sekitarnya, dengan bahasa visual warung kekinian yang berani, dial **ENERGY 3 / RHYTHM 2 / MOTION 3** (animasi tetap ditahan di titik yang perlu saja).

## Kenapa begini

- **Merah cabai `#C8161D` sebagai blok utama.** Cireng chili oil adalah produk yang paling dikenal dari konten TikTok owner; merah cabai membuat halaman terasa pedas dan hangat, bukan landing page SaaS.
- **Kuning gorengan `#FFB000` sebagai aksen.** Warna ini hanya muncul di CTA utama, stiker harga, ticker, dan nomor langkah. Karena jarang, mata langsung tahu ke mana harus menoleh.
- **Cokelat ink `#2B120C` dan krem `#FFFDF8`.** Pengganti hitam-putih murni supaya nuansa gorengan tetap terasa. Krem juga jadi warna kertas pada kartu foto.
- **Hijau `#1F7A4D` hanya untuk status "Buka".** Status tutup memakai ink; hijau tidak dipakai untuk dekorasi lain.
- **Bricolage Grotesque + Plus Jakarta Sans.** Bricolage memberi karakter pada judul besar dan nama menu; Plus Jakarta Sans menjaga daftar harga dan teks panjang tetap enak dibaca.
- **Polaroid miring dengan bayangan offset keras.** Meniru foto makanan yang ditempel di dinding warung dan menonjolkan foto asli dari TikTok owner tanpa perlu bingkai dekoratif lain.
- **Kartu menu bergaya daftar harga warung.** Nama, titik-titik, harga, tombol tambah. Kategori di layar lebar tampil dua baris tanpa perlu digeser; di ponsel menjadi tab yang bisa digulir dengan petunjuk pudar di tepi.
- **Ilustrasi cireng belah buatan sendiri.** Tidak ada foto utuh dan terbelah dengan sudut yang sama, jadi penampakan "belah cireng" dibuat sebagai SVG. Isian yang disebut (ayam suwir, ayam ori, jando, baso, keju, usus, ati ampela) diambil dari menu asli.
- **Nama toko ditulis sebagai teks, bukan logo.** Belum ada file logo dari owner, jadi tidak dibuat logo palsu.

## Peran animasi

| Animasi | Kenapa ada |
|---|---|
| Hero masuk bertahap | Memperkenalkan nama, status, dan foto dalam satu tarikan napas saat halaman dibuka. |
| Ticker bergeser mengikuti scroll | Menunjukkan variasi menu tanpa loop tanpa henti. Berhenti total saat mode tenang. |
| Belah cireng ter-pin | Momen utama: cireng terbelah, isian muncul, dan tujuh pilihan isi berganti mengikuti scroll. |
| Ganti kategori menu | Baris lama memudar, baris baru masuk, pil kategori meluncur ke tab aktif. |
| Titik terbang ke keranjang | Menunjukkan ke mana menu yang ditambah pergi. |
| Total bergulir | Memberi umpan balik bahwa angka total benar-benar berubah. |
| Lembar keranjang naik dari bawah | Menegaskan keranjang sebagai panel sementara, bukan halaman baru. |

Semua animasi berhenti di `prefers-reduced-motion: reduce`: tidak ada pin, tidak ada titik terbang, tidak ada hitungan bergulir; belah cireng langsung tampil dalam kondisi akhir dan daftar isi ditulis sebagai teks.

## Batasan mode demo

- `SHOP.kirimKeWA` di `src/data/shop.ts` bernilai `false`, jadi tombol pesan hanya menampilkan contoh pesan dan tombol salin. Tidak ada pesan yang dikirim ke nomor owner.
- Label "Demo, belum resmi" tampil di banner atas, catatan keranjang, dan footer.
- `noindex` dipasang di `index.html`; `robots.txt` sengaja tetap mengizinkan crawl supaya Google bisa membaca `noindex`.
- Tidak ada testimoni, statistik penjualan, rating, atau label "favorit" karena datanya belum terverifikasi.
