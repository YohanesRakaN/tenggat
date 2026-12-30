# Tenggat: frontend

Next.js 16 (App Router, JavaScript), Tailwind CSS 4, shadcn/ui, GSAP, TanStack Query, React Hook Form, dan Zod.

```bash
pnpm install
pnpm dev      # http://localhost:3000
pnpm lint
pnpm test
pnpm build
```

## Struktur

```text
src/app/            rute; tiap page.js hanya memanggil satu komponen
src/components/ui/  komponen shadcn, disesuaikan dengan token di brief/
src/components/     satu folder per halaman (page.jsx) dan folder komponen bersama; lihat ../DOKUMENTASI.md
src/hooks/          pengolahan data dan animasi; komponen tidak pernah memanggil API langsung
src/lib/api.js      satu-satunya pintu ke API Go
src/lib/            aturan murni (tanggal, anggaran, bentrok, geser tanggal, periode) dan ujinya
```

## Data

Semua data berasal dari API di `backend/`; kontraknya ada di `backend/API.md`. Buka frontend di alamat yang sama dengan `WEB_ORIGIN` di backend (bawaan `http://localhost:3000`), karena alamat lain ditolak CORS.

Alamat API bawaan adalah `https://tenggat-three.vercel.app/api`. Untuk memakai backend lokal, jalankan backend lalu buat `.env.local`:

```text
NEXT_PUBLIC_API_URL=http://localhost:8080/api
```

- API menyimpan periode sebagai teks di tiap event, jadi daftar periode disusun dari event yang ada.
- PIC dan pembayar berupa teks bebas. Sarannya diambil dari nama yang sudah pernah dipakai.
- Geser tanggal mengirim satu `PUT` untuk event dan satu untuk tiap tugas yang belum selesai. Bila ada yang gagal, `api.js` mengembalikan yang sudah tersimpan. Endpoint satu transaksi di backend akan lebih aman.
