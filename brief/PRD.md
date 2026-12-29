# PRD Tenggat v1 untuk AI agent

29 Des 2026 · @Nona

Tenggat (nama kerja) adalah web untuk menyusun timeline event dan memantau anggarannya dalam satu periode kepengurusan. Pengguna pertama v1 adalah GDGoC Universitas Gunadarma. Struktur datanya sudah siap untuk banyak organisasi, sehingga EO dan WO bisa masuk di versi berikutnya.

## Tugas AI agent

Hasilkan 10 base prompt dari PRD ini, satu file per prompt di folder `prompts/`. Setiap prompt dijalankan berurutan oleh coding agent dalam sesi terpisah, jadi isinya harus lengkap tanpa mengandalkan percakapan sebelumnya.

| File | Isi prompt | Bergantung pada |
| --- | --- | --- |
| `00-project-rules.md` | Aturan tetap: stack, struktur folder, konvensi, larangan. Disertakan di semua prompt lain | - |
| `01-scaffold.md` | Monorepo, Docker lokal, env, lint, CI | 00 |
| `02-database.md` | Migrasi, constraint, query sqlc, data seed | 01 |
| `03-auth-tenant.md` | Login Google, sesi, undangan, peran, isolasi organisasi | 02 |
| `04-design-system.md` | Token warna, huruf, dan komponen dasar dari design brief | 01 |
| `05-events-tasks.md` | Periode, event, tugas, geser tanggal | 03, 04 |
| `06-templates.md` | Template dan pembuatan event dari template | 05 |
| `07-calendar.md` | Kalender dan peringatan bentrok | 05 |
| `08-budget.md` | Anggaran, pengeluaran, nota, reimburse | 05 |
| `09-dashboard-release.md` | Beranda, uji menyeluruh, kesiapan rilis | 06, 07, 08 |

Setiap file prompt memakai susunan yang sama:

```markdown
# <Nomor dan nama>
## Tujuan
Satu kalimat hasil akhir.
## Konteks
Bagian PRD yang relevan, disalin utuh beserta ID fitur (mis. F3).
## Cakupan
File, tabel, endpoint, dan halaman yang dibuat atau diubah.
## Di luar cakupan
Hal yang tidak boleh dikerjakan di langkah ini.
## Langkah
Urutan kerja.
## Kriteria terima
Daftar yang bisa diuji, disalin dari PRD.
## Verifikasi
Perintah yang harus dijalankan dan hasil yang diharapkan.
```

Aturan saat menyusun prompt:

- Jangan menambah fitur, tabel, atau dependensi yang tidak ada di PRD.
- Jika PRD tidak menjawab suatu hal, tulis di `prompts/QUESTIONS.md` beserta usulan jawabannya. Jangan menebak diam-diam.
- Jika PRD dan design brief bertentangan, PRD menentukan perilaku dan design brief menentukan tampilan.
- Setiap ID fitur F1-F8 harus muncul di minimal satu prompt. Buat tabel cakupannya di `prompts/README.md`.

## Produk

VP Operation harus menyusun timeline setiap event selama satu periode sambil memantau keuangannya. Tenggat menyatukan keduanya: saat tanggal event bergeser, deadline tugas ikut dihitung ulang, dan realisasi biaya selalu terlihat di samping anggarannya.

Versi 1 berhasil jika:

- Event baru dari template siap dengan seluruh deadline dalam waktu kurang dari 2 menit.
- Menggeser tanggal event tidak memerlukan edit deadline satu per satu.
- Sisa anggaran setiap event terlihat tanpa membuka spreadsheet.

### Istilah

- **Organisasi:** pemilik data, misalnya GDGoC Universitas Gunadarma. Di UI disebut “Organisasi”, di kode `organization`.
- **Periode:** masa kepengurusan, misalnya 2026/2027.
- **Event:** satu acara di dalam satu periode.
- **Tugas:** pekerjaan dengan PIC dan deadline di dalam event.
- **Hari H:** tanggal mulai event. H-14 berarti 14 hari sebelumnya, H+3 berarti 3 hari sesudahnya.
- **PIC:** anggota yang bertanggung jawab atas event atau tugas.

### Ruang lingkup

Masuk v1: F1 sampai F8 di bawah.

Tidak masuk v1: alur persetujuan, rundown live, generator LPJ, vendor, portal klien, invoice, WhatsApp dan email otomatis, chat, pembayaran online, pencatatan pemasukan, aplikasi native. Jangan membuat tabel atau tombol “segera hadir” untuk fitur ini.

### Peran dan hak akses

Peran berlaku per organisasi. Satu pengguna bisa punya peran berbeda di organisasi lain. VP Operation memakai peran Admin.

| Aksi | Owner | Admin | Bendahara | Anggota |
| --- | --- | --- | --- | --- |
| Melihat event, tugas, kalender | Ya | Ya | Ya | Ya |
| Mengubah status tugas miliknya | Ya | Ya | Ya | Ya |
| Mengelola periode, event, tugas, template | Ya | Ya | Tidak | Tidak |
| Melihat anggaran dan semua pengeluaran | Ya | Ya | Ya | Tidak |
| Mengelola pos anggaran | Ya | Ya | Ya | Tidak |
| Mencatat pengeluaran | Ya | Ya | Ya | Ya, dan hanya melihat miliknya |
| Menandai reimburse lunas | Ya | Tidak | Ya | Tidak |
| Mengundang dan mengubah peran anggota | Ya | Ya, kecuali Owner | Tidak | Tidak |
| Mengubah organisasi dan mengalihkan Owner | Ya | Tidak | Tidak | Tidak |

Setiap organisasi selalu punya tepat satu Owner.

## Fitur dan kriteria terima

### F1. Masuk, organisasi, dan anggota

Pengguna masuk dengan akun Google. Tidak ada password di v1, sehingga tidak perlu layanan email untuk reset.

- Pengguna tanpa organisasi diarahkan ke halaman Buat organisasi dan menjadi Owner.
- Owner atau Admin membuat undangan dengan email dan peran, lalu menyalin tautannya untuk dikirim sendiri.
- Undangan berlaku 7 hari, sekali pakai, dan hanya bisa diterima akun Google dengan email yang sama.
- Anggota yang dikeluarkan langsung kehilangan akses. Tugas dan pengeluaran lamanya tetap ada.

### F2. Periode

- Periode punya nama, tanggal mulai, dan tanggal selesai.
- Hanya satu periode aktif per organisasi. Periode lama tetap bisa dibuka dalam mode baca saja.
- Tanggal event harus berada di dalam rentang periodenya.

### F3. Event

- Isian: nama, jenis, tanggal mulai, tanggal selesai, jam (opsional), lokasi (offline atau online), PIC, deskripsi.
- Status: `planned`, `ongoing`, `done`, `cancelled`. Status diubah manual.
- Event bisa diduplikasi beserta tugasnya. Pengeluaran tidak ikut disalin.
- Event yang punya pengeluaran tidak bisa dihapus, hanya dibatalkan.

### F4. Tugas dan timeline mundur

- Isian: judul, catatan, PIC, status (`todo`, `doing`, `done`), dan deadline.
- Deadline punya dua mode. `relative` disimpan sebagai selisih hari dari hari H. `fixed` disimpan sebagai tanggal pasti.
- Daftar tugas bisa disaring menurut PIC, status, dan terlambat.
- Tugas terlambat adalah tugas yang belum `done` dan deadline-nya sebelum hari ini menurut zona waktu organisasi.

### F5. Geser tanggal event

Ini fitur inti v1.

- Saat tanggal mulai diubah, tampilkan pratinjau sebelum menyimpan: tugas, deadline lama, deadline baru.
- Hanya tugas `relative` yang belum `done` ikut bergeser. Tugas `fixed` dan `done` tidak berubah.
- Tugas yang deadline barunya sudah lewat ditandai di pratinjau, tetapi tidak menghalangi penyimpanan.
- Lama event dipertahankan: tanggal selesai bergeser dengan jumlah hari yang sama.
- Perubahan event dan semua tugas disimpan dalam satu transaksi. Jika satu gagal, semuanya batal.

Contoh: event 22 November digeser ke 29 November. Tugas H-14 berubah dari 8 menjadi 15 November. Tugas `fixed` 10 November tetap 10 November.

### F6. Template

- Template berisi jenis event, daftar tugas dengan selisih hari, dan pos anggaran dengan nominal bawaan.
- Template bisa dibuat dari nol atau dari event yang sudah ada.
- Mengubah template tidak mengubah event yang sudah dibuat darinya.
- Seed awal: Info Session, Workshop, dan Study Jam. Info Session memuat gladi H-1, unggah postingan publikasi, siapkan QR form pendaftaran, siapkan form feedback, dan operator OBS di hari H.

### F7. Kalender dan peringatan bentrok

- Tampilan bulan dan daftar, berisi event dan deadline tugas dalam satu periode.
- Saring menurut PIC dan jenis item.
- Peringatan muncul jika dua event yang tidak dibatalkan bertumpuk tanggalnya dan memakai PIC atau lokasi offline yang sama. Nama lokasi dibandingkan tanpa membedakan huruf besar dan spasi di ujung.
- Jika kedua event punya jam, bentrok hanya dihitung bila jamnya bertumpuk.
- Peringatan tidak menghalangi penyimpanan.

### F8. Anggaran dan pengeluaran

- Setiap event punya pos anggaran dengan nama dan nominal rencana.
- Pengeluaran punya nominal, tanggal, keterangan, pos anggaran (opsional), pembayar, dan nota (opsional).
- Nota berupa JPG, PNG, WebP, atau PDF, maksimal 5 MB. Pengeluaran tanpa nota diberi tanda.
- Status reimburse: `none`, `pending`, `paid`. `none` berarti dibayar dari kas organisasi.
- Setiap pos dan total event menampilkan rencana, realisasi, dan sisa. Peringatan muncul mulai 80%, dan status “melebihi anggaran” muncul di atas 100%.
- Pengeluaran tanpa pos tetap masuk total event dan tampil sebagai “Tanpa pos”.
- Halaman Keuangan merangkum semua event dalam periode dan bisa diekspor ke CSV.
- Pengeluaran yang dihapus disimpan sebagai arsip dan tercatat di log aktivitas.

### Beranda

Beranda menampilkan event terdekat, tugas terlambat, tugas 7 hari ke depan, dan ringkasan anggaran periode aktif. Anggota tidak melihat ringkasan anggaran.

## Arsitektur

Browser hanya berbicara dengan domain Next.js. Next.js meneruskan `/api/*` ke Go, dan hanya Go yang mengakses Neon dan penyimpanan nota. Dengan begitu cookie sesi tetap satu domain dan semua aturan akses ada di satu tempat.

| Bagian | Pilihan | Aturan |
| --- | --- | --- |
| Frontend | Next.js 16, App Router, JavaScript | File `.js` dan `.jsx` saja. Tidak ada `.ts`, `.tsx`, atau `tsconfig.json`; pakai `jsconfig.json` untuk alias |
| Styling | Tailwind CSS | Warna hanya lewat token dari design brief |
| Data di klien | TanStack Query | Semua request lewat satu modul `lib/api.js` |
| Form | React Hook Form dan Zod | Validasi klien untuk kenyamanan; validasi Go yang menentukan |
| Backend | Go stabil terbaru, `net/http` dan chi | Kunci versi di `go.mod` saat scaffold |
| Akses database | pgx v5 dan sqlc | SQL ditulis manual, tanpa ORM |
| Migrasi | golang-migrate | Setiap migrasi punya `up` dan `down` |
| Database | Neon Postgres | Branch terpisah untuk development dan production |
| Berkas nota | Penyimpanan kompatibel S3, misalnya Cloudflare R2 | Bucket privat, akses lewat presigned URL |
| Pengujian | `go test`, Vitest, Playwright | Lihat bagian Pengujian |

### Aturan khusus Next.js

- Pakai minimal 16.4.5, yaitu versi 16 yang memuat [perbaikan keamanan November 2026](https://nextjs.org/blog/november-2026-security-release). Cek rilis keamanan yang lebih baru saat scaffold.
- Jangan aktifkan Cache Components di v1. Rilis tersebut memperbaiki celah yang dapat membocorkan data antar-tenant lewat cache, dan data Tenggat memang terpisah per organisasi.
- Semua data organisasi diambil dengan `cache: "no-store"`.
- Tidak ada logika bisnis atau akses database di Next.js.

### Aturan khusus Neon

- Aplikasi memakai connection string dengan `-pooler`. Migrasi memakai connection string langsung.
- Pooler berjalan dalam [mode transaksi](https://neon.com/docs/connect/connection-pooling), jadi jangan memakai `SET` tingkat sesi, `LISTEN/NOTIFY`, atau advisory lock tingkat sesi.
- Atur batas umur koneksi di `pgxpool` dan ulangi koneksi yang gagal dengan jeda bertahap.
- Pakai region yang sama atau paling dekat dengan server Go.

### Struktur folder

```text
tenggat/
  apps/web/                Next.js
    app/(auth)/            masuk, undangan, buat organisasi
    app/o/[orgSlug]/       semua halaman dalam organisasi
    components/ui/         komponen dasar
    features/<fitur>/      komponen dan hook per fitur
    lib/api.js             klien API
  apps/api/                Go
    cmd/server/main.go
    internal/<fitur>/      handler.go, service.go, service_test.go
    internal/platform/     config, db, auth, storage, httpx
    db/migrations/
    db/queries/            sumber sqlc
    openapi.yaml           kontrak API
  prompts/
  docker-compose.yml       Postgres dan MinIO lokal
  .env.example
```

Alur di Go selalu handler → service → query. Handler mengurus HTTP, service memegang aturan bisnis dan transaksi.

### Variabel lingkungan

```text
APP_ENV                development | test | production
WEB_ORIGIN             alamat publik Next.js
API_INTERNAL_URL       alamat Go untuk rewrite Next.js
DATABASE_URL           Neon, pooled
DATABASE_URL_DIRECT    Neon, direct, hanya untuk migrasi
GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET
S3_ENDPOINT, S3_BUCKET, S3_ACCESS_KEY, S3_SECRET_KEY
```

Rahasia tidak boleh memakai awalan `NEXT_PUBLIC_` dan tidak boleh masuk repository.

## Model data

Semua tabel memakai `id uuid`, `created_at`, dan `updated_at`. Semua tabel milik organisasi memakai `organization_id` yang wajib diisi.

| Tabel | Kolom utama |
| --- | --- |
| `users` | google_sub (unik), email, name, avatar_url |
| `sessions` | user_id, token_hash (unik), expires_at |
| `organizations` | name, slug (unik), timezone (bawaan `Asia/Jakarta`) |
| `memberships` | organization_id, user_id, role, removed_at; unik per organisasi dan user |
| `invitations` | organization_id, email, role, token_hash, expires_at, accepted_at |
| `periods` | organization_id, name, start_date, end_date, is_active |
| `templates` | organization_id, name, event_type |
| `template_tasks` | organization_id, template_id, title, notes, offset_days, position |
| `template_budget_items` | organization_id, template_id, name, planned_amount, position |
| `events` | organization_id, period_id, name, event_type, start_date, end_date, start_time, end_time, location_type, location, pic_membership_id, status, description |
| `tasks` | organization_id, event_id, title, notes, assignee_membership_id, status, due_mode, offset_days, due_date, position, completed_at |
| `budget_items` | organization_id, event_id, name, planned_amount, position |
| `expenses` | organization_id, event_id, budget_item_id, amount, spent_on, description, paid_by_membership_id, reimbursement_status, receipt_key, deleted_at |
| `activity_logs` | organization_id, actor_user_id, action, entity_type, entity_id, changes (jsonb) |

Aturan yang ditegakkan database:

- Foreign key antar tabel organisasi bersifat gabungan `(organization_id, id)`, sehingga tugas organisasi A tidak bisa menunjuk event organisasi B.
- Indeks unik parsial menjamin satu periode aktif dan satu Owner aktif per organisasi.
- Uang disimpan sebagai `bigint` rupiah utuh. Nominal pengeluaran lebih dari 0, nominal rencana minimal 0. Jangan memakai float.
- `due_date` selalu terisi. `offset_days` wajib untuk `relative` dan harus kosong untuk `fixed`.
- Tanggal event dan deadline memakai `date`. Waktu kejadian sistem memakai `timestamptz`.

## Kontrak API

Awalan semua endpoint adalah `/api/v1`. Endpoint dalam organisasi diawali `/orgs/{orgId}`. Tulis `openapi.yaml` sebelum handler.

| Fitur | Endpoint |
| --- | --- |
| Sesi | `GET /auth/google/start`, `GET /auth/google/callback`, `POST /auth/logout`, `GET /me` |
| Organisasi | `POST /orgs`, `GET` dan `PATCH /orgs/{orgId}`, `POST .../transfer-ownership` |
| Anggota | `GET .../members`, `PATCH` dan `DELETE .../members/{id}` |
| Undangan | `GET` dan `POST .../invitations`, `DELETE .../invitations/{id}`, `POST /invitations/accept` |
| Periode | `GET` dan `POST .../periods`, `PATCH .../periods/{id}`, `POST .../periods/{id}/activate` |
| Event | `GET` dan `POST .../events`, `GET`, `PATCH`, `DELETE .../events/{id}`, `POST .../events/{id}/duplicate` |
| Geser tanggal | `POST .../events/{id}/reschedule/preview`, `POST .../events/{id}/reschedule` |
| Tugas | `GET .../tasks`, `POST .../events/{id}/tasks`, `PATCH` dan `DELETE .../tasks/{id}` |
| Template | `GET` dan `POST .../templates`, `GET`, `PUT`, `DELETE .../templates/{id}`, `POST .../events/{id}/save-as-template` |
| Kalender | `GET .../calendar?from=&to=`, `POST .../conflicts/check` |
| Anggaran | `GET .../events/{id}/budget`, `POST .../events/{id}/budget-items`, `PATCH` dan `DELETE .../budget-items/{id}` |
| Pengeluaran | `GET .../expenses`, `POST .../events/{id}/expenses`, `PATCH` dan `DELETE .../expenses/{id}`, `POST .../expenses/{id}/reimburse` |
| Nota | `POST .../expenses/{id}/receipt-upload`, `POST .../expenses/{id}/receipt-confirm`, `GET .../expenses/{id}/receipt` |
| Laporan | `GET .../dashboard`, `GET .../finance/summary`, `GET .../finance/export.csv` |

Tanggal event hanya boleh diubah lewat `reschedule`, bukan `PATCH`. Permintaan `reschedule` menyertakan `updated_at` dari pratinjau. Jika event sudah berubah sejak itu, balas 409 dan minta pratinjau ulang.

Daftar memakai paginasi `?cursor=&limit=` dengan batas bawaan 50 dan maksimal 100. Nama field JSON memakai `snake_case`.

```json
{
  "error": {
    "code": "validation_failed",
    "message": "Periksa kembali isian Anda.",
    "fields": { "start_date": "Tanggal harus di dalam periode 2026/2027." }
  }
}
```

Kode HTTP: 401 belum masuk, 403 peran tidak cukup, 404 tidak ada atau milik organisasi lain, 409 bentrok versi atau aturan, 422 validasi.

## Keamanan

- Token sesi acak 32 byte dikirim lewat cookie `HttpOnly`, `Secure`, `SameSite=Lax`. Database hanya menyimpan hash-nya. Sesi berlaku 30 hari.
- Login Google memakai authorization code dengan `state`, `nonce`, dan PKCE. Verifikasi ID token dan pastikan email terverifikasi.
- Request yang mengubah data ditolak jika header `Origin` bukan `WEB_ORIGIN`.
- Setiap request organisasi memeriksa keanggotaan aktif di database. `orgId` dari klien tidak pernah dipercaya begitu saja.
- Setiap query organisasi menyaring `organization_id`.
- Setelah unggah, server memeriksa ukuran dan jenis nota yang sebenarnya. Presigned URL berlaku 5 menit.
- Sel CSV yang diawali `=`, `+`, `-`, atau `@` diberi awalan tanda kutip tunggal agar tidak dijalankan sebagai rumus. Kolom nominal tetap angka.
- Login dan penerimaan undangan dibatasi lajunya per IP.
- Log aplikasi tidak memuat token, cookie, atau isi nota.

## Kualitas

- Seluruh teks UI berbahasa Indonesia. Nama di kode berbahasa Inggris.
- Format uang `Rp1.250.000`, format tanggal `22 Nov 2026`.
- Semua alur bisa dipakai di lebar 360 px dan dengan keyboard. Target aksesibilitas WCAG 2.2 AA.
- Endpoint daftar merespons di bawah 500 ms pada persentil 95 dengan 50 event dan 2.000 tugas, di luar waktu bangun Neon.
- Setiap halaman data punya kondisi memuat, kosong, dan gagal.

## Pengujian

Uji berikut wajib ada:

- **Hitung tanggal:** H-14, H, H+3, pergantian tahun, 29 Februari.
- **Geser tanggal:** tugas `relative`, `fixed`, dan `done`; pembatalan penuh saat satu pembaruan gagal; balasan 409.
- **Isolasi:** pengguna organisasi A mendapat 404 untuk setiap jenis data organisasi B.
- **Hak akses:** setiap baris tabel peran, termasuk yang ditolak.
- **Anggaran:** 79%, 80%, 100%, di atas 100%, rencana 0, dan pengeluaran tanpa pos.
- **Alur utama di Playwright:** buat event dari template, geser tanggal, catat pengeluaran, periksa sisa anggaran.

Untuk uji otomatis, sediakan login palsu yang hanya dikompilasi dengan build tag `testauth`. Build production tidak boleh memuatnya.

## Urutan pengerjaan

1. **Fondasi (prompt 01-04).** Selesai jika pengguna bisa masuk, membuat organisasi, dan mengundang anggota.
2. **Timeline (prompt 05-07).** Selesai jika satu periode GDGoC bisa direncanakan sampai kalender.
3. **Keuangan (prompt 08).** Selesai jika anggaran satu event cocok dengan catatan manual.
4. **Rilis (prompt 09).** Selesai jika semua uji lulus dan migrasi sudah dicoba di branch Neon terpisah.

Satu langkah dianggap selesai jika kriteria terimanya terpenuhi, `go test ./...`, lint, dan build lulus, `openapi.yaml` sesuai dengan handler, dan tidak ada file TypeScript.

## Keputusan yang perlu dikonfirmasi

Agent memakai pilihan bawaan sampai Anda mengubahnya.

| Pertanyaan | Pilihan bawaan |
| --- | --- |
| Nama produk final? | Tenggat |
| Apakah semua pengurus punya akun Google? | Ya, login hanya lewat Google |
| Apakah kas masuk dan sponsor perlu dicatat? | Tidak di v1, hanya anggaran dan pengeluaran |
| Apakah anggota boleh melihat anggaran event? | Tidak |
| Di mana aplikasi dijalankan? | Next.js di Vercel, Go sebagai container Docker |
| Di mana nota disimpan? | Cloudflare R2 |
