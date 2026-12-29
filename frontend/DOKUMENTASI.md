# Dokumentasi frontend Tenggat

Panduan membaca kode di `tenggat-frontend/`: apa isi tiap halaman, file mana yang terlibat, dan komponen apa saja yang ada. Semua path di bawah dihitung dari `tenggat-frontend/`.

Cara menjalankan proyek ada di `tenggat-frontend/README.md`. Kontrak API ada di `backend/API.md`.

## Isi

1. [Gambaran besar](#1-gambaran-besar)
2. [Kerangka semua halaman](#2-kerangka-semua-halaman)
3. [Halaman](#3-halaman)
4. [Hooks](#4-hooks)
5. [Lib](#5-lib)
6. [Contoh alur lengkap: mencatat pengeluaran](#6-contoh-alur-lengkap-mencatat-pengeluaran)
7. [Mau mengubah apa, buka file mana](#7-mau-mengubah-apa-buka-file-mana)
8. [Daftar komponen](#8-daftar-komponen)

## 1. Gambaran besar

Kode dibagi menjadi empat lapisan. Tiap lapisan hanya punya satu tugas:

| Lapisan | Folder | Tugas |
| --- | --- | --- |
| Rute | `src/app/` | Menentukan alamat halaman. Isinya pendek, hanya memanggil satu komponen |
| Komponen | `src/components/` | Menampilkan data dan menerima klik atau isian pengguna |
| Hook | `src/hooks/` | Mengambil, menggabungkan, dan mengubah data untuk komponen |
| Lib | `src/lib/` | Memanggil API dan menghitung aturan, tanpa tampilan |

Data mengalir seperti ini:

```text
page.js → komponen → hook → src/lib/api.js → API Go → database
```

Komponen tidak pernah memanggil API langsung. Jadi kalau alamat atau bentuk API berubah, mulailah dari `src/lib/api.js`.

### Susunan folder components

```text
src/components/
  Beranda/  Event/  EventDetail/        satu folder per halaman
  Tugas/  Kalender/  Keuangan/
  buttons/    tombol dan menu yang bisa diklik
  dialogs/    jendela formulir dan konfirmasi
  forms/      isian formulir
  filters/    saringan daftar
  lists/      baris dan daftar data
  charts/     penggaris Hari H dan batang anggaran
  feedback/   tampilan memuat, kosong, gagal, dan peringatan
  layout/     kerangka halaman
  ui/         komponen dasar shadcn/ui
```

- Di folder halaman, `page.jsx` adalah halamannya. File lain di folder itu hanya dipakai halaman tersebut.
- Komponen yang dipakai beberapa bagian dikelompokkan menurut jenisnya, bukan menurut halamannya.
- `src/components/Event/page.jsx` berisi tampilan, sedangkan `src/app/(app)/event/page.js` menentukan alamatnya. Keduanya selalu berpasangan.

Tiga istilah yang sering muncul di kode:

- **Hari H:** tanggal mulai event. `H-7` berarti 7 hari sebelumnya, `H+3` berarti 3 hari sesudahnya. Di kode disebut *offset*.
- **Query:** pengambilan data lewat TanStack Query. Hasilnya disimpan sementara dan dipakai bersama oleh semua komponen.
- **Mutation:** perubahan data (tambah, ubah, hapus). Setelah selesai, semua query disegarkan supaya layar selalu cocok dengan database.

## 2. Kerangka semua halaman

File berikut dipakai oleh semua halaman:

| File | Fungsi |
| --- | --- |
| `src/app/layout.js` | Kerangka HTML, font, dan judul tab browser |
| `src/app/globals.css` | Tailwind dan token warna |
| `src/components/layout/providers.jsx` | Menyiapkan TanStack Query dan notifikasi (toast) |
| `src/app/(app)/layout.js` | Memasang `AppShell` di semua halaman |
| `src/components/layout/app-shell.jsx` | Sidebar di desktop, navigasi bawah di HP, dan area konten |
| `src/components/layout/navigation.js` | Daftar menu beserta ikonnya |
| `src/components/buttons/period-switcher.jsx` | Pilihan periode |
| `src/components/layout/brand.jsx` | Logo dan nama Tenggat |
| `src/components/layout/page-header.jsx` | Judul halaman (`PageHeader`) dan kotak putih berjudul (`Panel`), dipanggil oleh tiap halaman |
| `src/components/feedback/states.jsx` | Tampilan memuat, gagal, dan kosong, dipanggil oleh tiap halaman |
| `src/hooks/use-app.js` | Menyimpan periode terpilih dan tanggal hari ini |
| `src/app/not-found.js` | Tampilan untuk alamat yang tidak ada |
| `src/app/error.js` | Tampilan saat halaman mengalami galat |

Nama folder `(app)` memakai tanda kurung agar tidak ikut menjadi alamat. `src/app/(app)/event/page.js` tetap dibuka lewat `/event`.

`AppShell` memuat daftar event lebih dulu, karena daftar periode disusun dari sana. Selama menunggu, yang tampil adalah kerangka abu-abu. Jika API mati, yang tampil adalah pesan galat dan tombol Coba lagi.

## 3. Halaman

| Halaman | Alamat | File rute | Komponen utama |
| --- | --- | --- | --- |
| Beranda | `/` | `src/app/(app)/page.js` | `BerandaPage` |
| Daftar event | `/event` | `src/app/(app)/event/page.js` | `EventPage` |
| Detail event | `/event/{id}` | `src/app/(app)/event/[eventId]/page.js` | `EventDetailPage` |
| Tugas | `/tugas` | `src/app/(app)/tugas/page.js` | `TugasPage` |
| Kalender | `/kalender` | `src/app/(app)/kalender/page.js` | `KalenderPage` |
| Keuangan | `/keuangan` | `src/app/(app)/keuangan/page.js` | `KeuanganPage` |

Kecuali Detail event, semua halaman hanya menampilkan data dari periode yang sedang dipilih.

### Beranda

Ringkasan periode: event terdekat, tugas terlambat, tugas 7 hari ke depan, dan anggaran.

| File | Peran di halaman ini |
| --- | --- |
| `src/components/Beranda/page.jsx` | Menyusun seluruh isi halaman |
| `src/components/Beranda/next-event.jsx` | Kartu event terdekat |
| `src/components/buttons/create-event-button.jsx` | Tombol Buat event |
| `src/components/charts/ruler.jsx` | Penggaris kecil pada event terdekat (`MiniRuler`) |
| `src/components/lists/task-row.jsx` | Satu baris tugas |
| `src/components/charts/budget-summary.jsx` | Rencana, realisasi, dan sisa |
| `src/components/charts/budget-bar.jsx` | Batang dan lencana anggaran |
| `src/hooks/use-dashboard.js` | Memilih event terdekat, tugas mendesak, dan event yang anggarannya perlu perhatian |

Data API: event, tugas, dan pengeluaran.

### Daftar event

Kartu untuk setiap event: status, tanggal, PIC, jumlah tugas selesai, dan penggaris kecil.

| File | Peran di halaman ini |
| --- | --- |
| `src/components/Event/page.jsx` | Menyusun isi halaman |
| `src/components/Event/event-cards.jsx` | Kartu-kartu event |
| `src/components/buttons/create-event-button.jsx` | Tombol Buat event |
| `src/components/dialogs/event-dialog.jsx` | Formulir event |
| `src/components/feedback/conflict-notice.jsx` | Peringatan bentrok |
| `src/components/charts/ruler.jsx` | Penggaris kecil |
| `src/hooks/use-events.js` | Mengambil event dan menyediakan aksinya |
| `src/hooks/use-tasks.js` | Menghitung tugas selesai dan terlambat |

Data API: event dan tugas. Membuat event memakai `POST /api/events`.

### Detail event

Halaman paling lengkap. Bagian atas memuat nama, status, dan aksi event. Di bawahnya ada tiga tab.

| File | Peran di halaman ini |
| --- | --- |
| `src/components/EventDetail/page.jsx` | Kepala halaman, menu aksi, dan ketiga tab |
| `src/components/buttons/event-status.jsx` | Lencana dan menu status event |
| `src/components/buttons/row-menu.jsx` | Menu titik tiga berisi aksi event |
| `src/components/dialogs/event-dialog.jsx` | Formulir Ubah event |
| `src/components/EventDetail/reschedule-dialog.jsx` | Dialog Geser tanggal beserta pratinjaunya |
| `src/components/feedback/conflict-notice.jsx` | Peringatan bentrok |
| `src/components/dialogs/confirm-dialog.jsx` | Konfirmasi sebelum menghapus |
| `src/hooks/use-events.js` | Data event, ubah, hapus, duplikasi, dan cek bentrok |
| `src/hooks/use-reschedule.js` | Pratinjau dan penyimpanan geser tanggal |

**Tab Timeline**

| File | Peran |
| --- | --- |
| `src/components/EventDetail/timeline-tab.jsx` | Penggaris Hari H dan tabel tugas |
| `src/components/charts/ruler.jsx` | Penggaris lengkap (`Ruler`) dan keterangan warnanya |
| `src/components/dialogs/task-dialog.jsx` | Formulir tambah dan ubah tugas |
| `src/components/filters/task-filters.jsx` | Saringan PIC dan status |
| `src/components/buttons/task-status.jsx` | Kotak centang dan menu status |

**Tab Anggaran**

| File | Peran |
| --- | --- |
| `src/components/EventDetail/budget-tab.jsx` | Menyusun isi tab |
| `src/components/charts/budget-summary.jsx` | Total rencana, realisasi, dan sisa |
| `src/components/lists/expense-list.jsx` | Daftar pengeluaran |
| `src/components/dialogs/expense-dialog.jsx` | Formulir pengeluaran |
| `src/hooks/use-finance.js` | Data dan aksi pengeluaran |

**Tab Info**

| File | Peran |
| --- | --- |
| `src/components/EventDetail/info-tab.jsx` | Periode, tanggal, lokasi, PIC, dan anggaran |

Perilaku yang perlu diingat:

- Tanggal mulai hanya bisa diubah lewat Geser tanggal, supaya deadline tugas ikut dihitung ulang.
- Geser tanggal memindahkan semua tugas yang belum selesai. Tugas yang sudah selesai tetap.
- Duplikasi menyalin event dan tugasnya, tetapi tidak menyalin pengeluaran.
- Event yang masih punya pengeluaran tidak bisa dihapus. Penolakannya datang dari API (409).

### Tugas

Semua tugas dalam periode, dikelompokkan menjadi Terlambat, Hari ini, 7 hari ke depan, Nanti, dan Selesai. Tugas dari event yang dibatalkan tidak ditampilkan.

| File | Peran di halaman ini |
| --- | --- |
| `src/components/Tugas/page.jsx` | Menyusun isi halaman |
| `src/components/Tugas/task-groups.jsx` | Kelompok tugas menurut waktu |
| `src/components/lists/task-row.jsx` | Satu baris tugas |
| `src/components/filters/task-filters.jsx` | Saringan PIC dan status |
| `src/components/buttons/task-status.jsx` | Kotak centang dan menu status |
| `src/hooks/use-tasks.js` | Mengambil dan mengubah tugas |
| `src/lib/tasks.js` | Aturan terlambat dan pengelompokan |

Data API: tugas dan event. Menambah tugas dilakukan dari Detail event, bukan dari halaman ini.

### Kalender

Event dan deadline dalam tampilan Bulan atau Daftar. Event yang bentrok diberi peringatan.

| File | Peran di halaman ini |
| --- | --- |
| `src/components/Kalender/page.jsx` | Menyusun halaman: saringan, pilihan tampilan, dan bulan |
| `src/components/Kalender/month-view.jsx` | Tampilan Bulan |
| `src/components/Kalender/list-view.jsx` | Tampilan Daftar |
| `src/components/Kalender/item-row.jsx` | Satu event atau deadline |
| `src/hooks/use-calendar.js` | Menggabungkan event dan tugas, menyaring, dan mengatur bulan |
| `src/lib/conflicts.js` | Aturan bentrok: tanggal bertumpuk dengan PIC atau lokasi yang sama |
| `src/lib/dates.js` | Menyusun kotak tanggal dalam sebulan |

Data API: event dan tugas. Halaman ini hanya menampilkan data, tidak mengubahnya.

### Keuangan

Total anggaran periode, rincian per event, daftar pengeluaran, dan ekspor CSV.

| File | Peran di halaman ini |
| --- | --- |
| `src/components/Keuangan/page.jsx` | Menyusun seluruh isi halaman |
| `src/components/charts/budget-summary.jsx` | Total periode |
| `src/components/charts/budget-bar.jsx` | Batang dan lencana anggaran |
| `src/components/lists/expense-list.jsx` | Daftar pengeluaran, bisa diubah dan dihapus |
| `src/hooks/use-finance.js` | Mengambil data, menghitung total, dan mengekspor |
| `src/lib/budget.js` | Peringatan mulai 80%, "Melebihi anggaran" di atas 100% |
| `src/lib/csv.js` | Membuat dan mengunduh file CSV |

Data API: event dan pengeluaran. Mencatat pengeluaran baru dilakukan dari tab Anggaran di Detail event.

## 4. Hooks

Semua ada di `src/hooks/`.

| File | Isi |
| --- | --- |
| `use-app.js` | `useAppState` menyiapkan periode dan tanggal hari ini; `useApp` membacanya dari komponen mana pun |
| `use-events.js` | `useAllEvents` (semua periode), `useEvents` (periode terpilih), `useEvent` (satu event), `useConflicts`, `usePeriodConflicts`, `useEventActions` |
| `use-tasks.js` | `useTasks` mengambil tugas dan menambahkan event, offset, serta tanda terlambat; `useTaskActions` untuk simpan, hapus, dan ganti status |
| `use-finance.js` | `useFinance` (data dan total), `useFinanceActions` (simpan, hapus), `useFinanceExport` (CSV) |
| `use-dashboard.js` | Isi Beranda |
| `use-calendar.js` | Isi dan saringan Kalender |
| `use-reschedule.js` | Pratinjau dan penyimpanan geser tanggal |
| `use-people.js` | Saran nama PIC dan pembayar, dari nama yang pernah dipakai |
| `use-app-form.js` | Menggabungkan React Hook Form dengan validasi Zod |
| `use-app-mutation.js` | Dasar semua perubahan data: toast berhasil atau gagal, lalu menyegarkan data |
| `use-animations.js` | Animasi GSAP: kemunculan kartu, penggaris, dan batang anggaran |

## 5. Lib

Semua ada di `src/lib/`.

| File | Isi |
| --- | --- |
| `api.js` | Satu-satunya file yang memanggil API, termasuk duplikasi dan geser tanggal |
| `api-error.js` | Bentuk galat dari API. Status `0` berarti API tidak bisa dihubungi |
| `schemas.js` | Validasi formulir event, tugas, dan pengeluaran |
| `dates.js` | Hitung dan format tanggal, misalnya `22 Nov 2026` dan `H-14` |
| `money.js` | Format rupiah, misalnya `Rp1.250.000` |
| `budget.js` | Hitung rencana, realisasi, sisa, dan tingkat peringatan |
| `conflicts.js` | Mencari event yang bentrok |
| `reschedule.js` | Menghitung pratinjau geser tanggal |
| `periods.js` | Menyusun daftar periode dan memilih periode awal |
| `tasks.js` | Aturan terlambat dan pengelompokan tugas |
| `people.js` | Pilihan saringan PIC |
| `labels.js` | Teks dan warna status |
| `csv.js` | Ekspor CSV |
| `utils.js` | `cn`, penggabung nama class Tailwind |
| `rules.test.js`, `api.test.js` | Uji otomatis, dijalankan dengan `pnpm test` |

Satu hal penting di `api.js`: `PUT` pada API mengganti seluruh data. Karena itu fungsi `merge` mengambil data terbaru dulu, menimpa bagian yang berubah, lalu mengirim semuanya. Tanpa langkah ini, mengganti status tugas akan ditolak karena judul dan tanggalnya kosong.

## 6. Contoh alur lengkap: mencatat pengeluaran

1. Pengguna menekan Catat pengeluaran di `budget-tab.jsx`, lalu `ExpenseDialog` terbuka.
2. Saat formulir dikirim, `use-app-form.js` memeriksanya dengan `expenseSchema` dari `schemas.js`. Isian yang salah langsung diberi pesan.
3. Jika benar, `saveExpense` dari `use-finance.js` memanggil `createExpense` di `api.js`.
4. `api.js` mengirim `POST /api/expenses` ke backend.
5. `use-app-mutation.js` menampilkan "Pengeluaran disimpan" dan menyegarkan semua data.
6. Dialog tertutup. Total di tab Anggaran, Beranda, dan Keuangan ikut memakai angka terbaru.

Event dan tugas memakai pola yang sama, dengan dialog dan hook masing-masing.

## 7. Mau mengubah apa, buka file mana

| Kebutuhan | File |
| --- | --- |
| Alamat API | `.env.local` dengan `NEXT_PUBLIC_API_URL`, lalu jalankan ulang `pnpm dev` |
| Warna | `src/app/globals.css` |
| Menu navigasi | `src/components/layout/navigation.js` |
| Lebar dan jarak area konten | `src/components/layout/app-shell.jsx` |
| Teks status | `src/lib/labels.js` |
| Batas peringatan anggaran | `src/lib/budget.js` |
| Aturan validasi formulir | `src/lib/schemas.js` |
| Menambah isian pada event | `schemas.js`, `event-dialog.jsx`, `info-tab.jsx`, dan backend |
| Menambah halaman | Buat `src/components/Nama/page.jsx`, panggil dari `src/app/(app)/nama/page.js`, lalu tambahkan ke `navigation.js` |

## 8. Daftar komponen

### Halaman Beranda: `src/components/Beranda/`

| Komponen | File | Fungsi |
| --- | --- | --- |
| `DashboardBody` * | `page.jsx` | Isi Beranda setelah data siap |
| `BerandaPage` | `page.jsx` | Halaman Beranda |
| `NextEvent` | `next-event.jsx` | Kartu event terdekat |

### Halaman Daftar event: `src/components/Event/`

| Komponen | File | Fungsi |
| --- | --- | --- |
| `EventPage` | `page.jsx` | Halaman daftar event |
| `EventCards` | `event-cards.jsx` | Kartu-kartu event |

### Halaman Detail event: `src/components/EventDetail/`

| Komponen | File | Fungsi |
| --- | --- | --- |
| `EventDetailPage` | `page.jsx` | Halaman detail event |
| `BudgetTab` | `budget-tab.jsx` | Tab Anggaran di detail event |
| `InfoTab` | `info-tab.jsx` | Tab Info |
| `RowNote` * | `reschedule-dialog.jsx` | Keterangan tiap tugas di pratinjau |
| `RescheduleForm` * | `reschedule-dialog.jsx` | Isi dan pratinjau geser tanggal |
| `RescheduleDialog` | `reschedule-dialog.jsx` | Dialog geser tanggal |
| `TimelineTab` | `timeline-tab.jsx` | Tab Timeline |

### Halaman Tugas: `src/components/Tugas/`

| Komponen | File | Fungsi |
| --- | --- | --- |
| `TugasPage` | `page.jsx` | Halaman Tugas |
| `TaskGroups` | `task-groups.jsx` | Kelompok tugas menurut waktu |

### Halaman Kalender: `src/components/Kalender/`

| Komponen | File | Fungsi |
| --- | --- | --- |
| `Calendar` * | `page.jsx` | Isi kalender untuk satu periode |
| `KalenderPage` | `page.jsx` | Halaman Kalender |
| `ItemRow` | `item-row.jsx` | Satu event atau deadline |
| `ListView` | `list-view.jsx` | Tampilan daftar |
| `MonthView` | `month-view.jsx` | Tampilan bulan |

### Halaman Keuangan: `src/components/Keuangan/`

| Komponen | File | Fungsi |
| --- | --- | --- |
| `KeuanganPage` | `page.jsx` | Halaman Keuangan |

### Tombol dan menu: `src/components/buttons/`

| Komponen | File | Fungsi |
| --- | --- | --- |
| `CreateEventButton` | `create-event-button.jsx` | Tombol yang membuka formulir event baru |
| `EventStatus` | `event-status.jsx` | Lencana dan menu status event |
| `PeriodSwitcher` | `period-switcher.jsx` | Pilihan periode |
| `RowMenu` | `row-menu.jsx` | Menu titik tiga |
| `TaskCheckbox` | `task-status.jsx` | Kotak centang selesai |
| `TaskStatus` | `task-status.jsx` | Lencana dan menu status tugas |

### Dialog: `src/components/dialogs/`

| Komponen | File | Fungsi |
| --- | --- | --- |
| `ConfirmDialog` | `confirm-dialog.jsx` | Konfirmasi sebelum menghapus |
| `EventForm` * | `event-dialog.jsx` | Isi formulir event |
| `EventDialog` | `event-dialog.jsx` | Dialog buat dan ubah event |
| `ExpenseForm` * | `expense-dialog.jsx` | Isi formulir pengeluaran |
| `ExpenseDialog` | `expense-dialog.jsx` | Dialog catat dan ubah pengeluaran |
| `TaskForm` * | `task-dialog.jsx` | Isi formulir tugas |
| `TaskDialog` | `task-dialog.jsx` | Dialog tambah dan ubah tugas |

### Isian formulir: `src/components/forms/`

| Komponen | File | Fungsi |
| --- | --- | --- |
| `Field` * | `form.jsx` | Label, petunjuk, dan pesan galat sebuah isian |
| `TextField` | `form.jsx` | Isian teks dan tanggal |
| `SuggestField` | `form.jsx` | Isian teks dengan saran |
| `MoneyField` | `form.jsx` | Isian rupiah |
| `SelectField` | `form.jsx` | Pilihan dalam formulir |
| `OffsetField` | `form.jsx` | Jumlah hari dari hari H |
| `FormDialog` | `form.jsx` | Bingkai dialog formulir |
| `DialogForm` | `form.jsx` | Formulir dengan tombol Batal dan Simpan |

### Saringan: `src/components/filters/`

| Komponen | File | Fungsi |
| --- | --- | --- |
| `FilterSelect` | `filter-select.jsx` | Pilihan saringan |
| `TaskFilters` | `task-filters.jsx` | Saringan PIC dan status |

### Daftar dan baris: `src/components/lists/`

| Komponen | File | Fungsi |
| --- | --- | --- |
| `ExpenseList` | `expense-list.jsx` | Daftar pengeluaran |
| `TaskRow` | `task-row.jsx` | Satu baris tugas |

### Penggaris dan batang anggaran: `src/components/charts/`

| Komponen | File | Fungsi |
| --- | --- | --- |
| `BudgetBar` | `budget-bar.jsx` | Batang pemakaian anggaran |
| `BudgetBadge` | `budget-bar.jsx` | Lencana peringatan anggaran |
| `BudgetSummary` | `budget-summary.jsx` | Rencana, realisasi, dan sisa |
| `Marker` * | `ruler.jsx` | Satu penanda pada penggaris |
| `Ruler` | `ruler.jsx` | Penggaris Hari H lengkap |
| `MiniRuler` | `ruler.jsx` | Penggaris satu baris |
| `RulerLegend` | `ruler.jsx` | Keterangan warna penggaris |

### Status dan peringatan: `src/components/feedback/`

| Komponen | File | Fungsi |
| --- | --- | --- |
| `ConflictNotice` | `conflict-notice.jsx` | Peringatan bentrok |
| `PageSkeleton` | `states.jsx` | Tampilan saat memuat |
| `ErrorState` | `states.jsx` | Tampilan saat gagal |
| `EmptyState` | `states.jsx` | Tampilan saat kosong |

### Kerangka: `src/components/layout/`

| Komponen | File | Fungsi |
| --- | --- | --- |
| `Sidebar` * | `app-shell.jsx` | Menu samping di desktop |
| `BottomNav` * | `app-shell.jsx` | Menu bawah di HP |
| `AppShell` | `app-shell.jsx` | Kerangka semua halaman |
| `Brand` | `brand.jsx` | Logo dan nama |
| `PageHeader` | `page-header.jsx` | Judul halaman dan tombolnya |
| `Panel` | `page-header.jsx` | Kotak putih berjudul |
| `Providers` | `providers.jsx` | TanStack Query dan toast |

Tanda * berarti komponen internal: hanya dipakai di dalam filenya sendiri.

### Komponen dasar: `src/components/ui/`

Komponen ini berasal dari shadcn/ui, bukan ditulis dari nol, lalu disesuaikan dengan rancangan di `brief/`. Tombol dasar `button.jsx` tetap di sini karena alat shadcn mencarinya di folder ini; tombol khusus Tenggat ada di `buttons/`.

- **Dipakai:** `alert-dialog`, `badge`, `button`, `checkbox`, `dialog`, `dropdown-menu`, `input`, `label`, `select`, `skeleton`, `sonner` (toast), `table`, `tabs`.
- **Belum dipakai halaman mana pun:** `radio-group`, `sheet`, `textarea`.
