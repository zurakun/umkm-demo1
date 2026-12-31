# Cireng Isi by Anggel (situs demo)

Situs statis satu halaman untuk UMKM Cireng Isi by Anggel, Rancapanggung dan Cililin, Bandung Barat. Dibuat dengan Vite, TypeScript, Tailwind CSS v4, dan GSAP ScrollTrigger. Tidak ada backend, database, atau layanan pihak ketiga selain embed Google Maps dan Google Fonts.

## Menjalankan

```bash
npm install
npm run dev       # server pengembangan
npm run build     # cek tipe lalu build ke dist/
npm run preview   # coba hasil build
```

Di Windows, kalau `npm` diblokir kebijakan PowerShell, pakai `npm.cmd`.

## Yang masih berstatus demo

1. **Label demo dan `noindex`.** Hapus banner "Demo, belum resmi" di `index.html`, komentar `noindex`, dan catatan demo di keranjang setelah owner setuju situs ini resmi.
2. **Kirim ke WhatsApp.** Ubah `kirimKeWA` di `src/data/shop.ts` menjadi `true` setelah nomor `0859-1597-12014` dipastikan aktif. Setelah itu tombol "Buat pesan WhatsApp" akan membuka `wa.me` dengan pesan yang sudah terisi.
3. **Sitemap dan canonical.** Belum dibuat karena domain resmi belum ada. Setelah domain diketahui, tambahkan `sitemap.xml`, `robots.txt` berisi baris `Sitemap:`, dan `og:image` memakai URL absolut.
4. **Foto.** Sepuluh foto di `public/images/` berasal dari konten TikTok `@ownercireng_angell` dan sebagian punya teks tempelan dari video. Ganti dengan foto asli tanpa tempelan kalau owner punya.
5. **Data yang perlu dikonfirmasi owner.** Ejaan "Anggel" vs "angel", nomor telepon, alamat kedua cabang, jam buka, dan harga bertanda rentang (Tempura, Basreng chili oil, Pisang kembung, Roti bakar).

## Struktur

- `index.html`: seluruh markup dan teks yang perlu terbaca Google sebelum JavaScript jalan.
- `src/data/shop.ts`: identitas toko, nomor, jam buka, dan koordinat dua cabang.
- `src/data/menu.ts`: kategori dan item menu.
- `src/components/`: hero, status buka/tutup, menu, keranjang, lokasi.
- `src/animations/`: belah cireng, reveal dan ticker, titik terbang ke keranjang.
- `src/lib/`: format rupiah, status jam WIB, deteksi mode tenang.
- `vite.config.ts`: plugin kecil yang menyisipkan JSON-LD `FoodEstablishment` saat build dari data yang sama dengan halaman.

## Catatan deploy

Vercel Hobby gratis untuk proyek non-komersial. Situs UMKM yang dipakai untuk berjualan sebaiknya memakai paket yang sesuai ketentuan Vercel atau hosting statis lain (Netlify, Cloudflare Pages, GitHub Pages). Hasil build ada di `dist/`.
