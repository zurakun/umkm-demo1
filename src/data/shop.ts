export const SHOP = {
  name: "Cireng Isi by Anggel",
  wa: "62859159712014",
  phoneDisplay: "0859-1597-12014",
  tiktok: "ownercireng_angell",
  // Demo: false = pesan tidak dikirim ke nomor owner, hanya ditampilkan sebagai contoh.
  // Ubah ke true setelah owner setuju dan nomor WhatsApp sudah dipastikan aktif.
  kirimKeWA: false,
  timeZone: "Asia/Jakarta",
  days: [2, 3, 4, 5, 6, 0] as readonly number[], // Selasa sampai Minggu, 0 = Minggu
  open: 14,
  close: 21,
};

export type Branch = {
  id: string;
  name: string;
  street: string;
  locality: string;
  region: string;
  postal: string;
  address: string;
  lat: number;
  lng: number;
  placeName: string;
};

export const BRANCHES: Branch[] = [
  {
    id: "rancapanggung",
    name: "Rancapanggung",
    street: "Cikadu, Sindangkerta",
    locality: "Bandung Barat",
    region: "Jawa Barat",
    postal: "40563",
    address: "Cikadu, Sindangkerta, Bandung Barat 40563",
    lat: -6.9810951,
    lng: 107.4283176,
    placeName: "Cireng isi by angel rancapanggung",
  },
  {
    id: "cililin",
    name: "Cililin",
    street: "Kp. Kebun Kelapa RT 01/RW 03, Cililin",
    locality: "Bandung Barat",
    region: "Jawa Barat",
    postal: "40562",
    address: "Kp. Kebun Kelapa RT 01/RW 03, Cililin, Bandung Barat 40562",
    lat: -6.9512145,
    lng: 107.4579292,
    placeName: "Cireng isi by angel cililin",
  },
];

export const mapEmbedUrl = (b: Branch) =>
  `https://www.google.com/maps?q=${b.lat},${b.lng}&z=16&hl=id&output=embed`;

export const directionsUrl = (b: Branch) =>
  `https://www.google.com/maps/dir/?api=1&destination=${b.lat},${b.lng}`;
