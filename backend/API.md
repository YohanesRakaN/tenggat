# Dokumentasi API Tenggat

API untuk mengelola event, tugas, dan pengeluaran. Backend memakai Go (`net/http`) dan database Neon Postgres.

- **Alamat dasar:** `http://localhost:8080`
- **Format data:** JSON
- **Login:** belum ada. API hanya bisa dibuka dari komputer yang menjalankannya.

## Daftar endpoint

| Method | Endpoint | Fungsi | Status berhasil |
| --- | --- | --- | --- |
| GET | `/api/events` | Menampilkan semua event | 200 |
| GET | `/api/events/{id}` | Menampilkan satu event | 200 |
| POST | `/api/events` | Menambah event | 201 |
| PUT | `/api/events/{id}` | Mengubah event | 200 |
| DELETE | `/api/events/{id}` | Menghapus event | 204 |
| GET | `/api/tasks` | Menampilkan semua tugas | 200 |
| GET | `/api/tasks/{id}` | Menampilkan satu tugas | 200 |
| POST | `/api/tasks` | Menambah tugas | 201 |
| PUT | `/api/tasks/{id}` | Mengubah tugas | 200 |
| DELETE | `/api/tasks/{id}` | Menghapus tugas | 204 |
| GET | `/api/expenses` | Menampilkan semua pengeluaran | 200 |
| GET | `/api/expenses/{id}` | Menampilkan satu pengeluaran | 200 |
| POST | `/api/expenses` | Menambah pengeluaran | 201 |
| PUT | `/api/expenses/{id}` | Mengubah pengeluaran | 200 |
| DELETE | `/api/expenses/{id}` | Menghapus pengeluaran | 204 |

`GET /api/tasks` dan `GET /api/expenses` bisa disaring menurut event dengan `?event_id=1`.

## Aturan umum

- Tanggal memakai format `YYYY-MM-DD`, misalnya `2027-01-23`.
- Uang berupa angka rupiah tanpa titik atau `Rp`, misalnya `1500000`.
- `id` dibuat database, jadi tidak perlu dikirim di body.
- `PUT` mengganti seluruh data. Field opsional yang tidak dikirim kembali ke nilai kosong atau bawaannya.
- `DELETE` yang berhasil tidak mengirim isi apa pun.

## Events

Menyimpan data acara.

| Field | Tipe | Wajib | Keterangan |
| --- | --- | --- | --- |
| `id` | angka | - | Dibuat otomatis |
| `name` | teks | Ya | Nama event |
| `period` | teks | Ya | Periode kepengurusan, misalnya `2026/2027` |
| `start_date` | tanggal | Ya | Tanggal mulai |
| `end_date` | tanggal | Ya | Tanggal selesai, tidak boleh sebelum `start_date` |
| `location` | teks | Tidak | Lokasi |
| `pic` | teks | Tidak | Penanggung jawab |
| `status` | teks | Tidak | `planned` (bawaan), `ongoing`, `done`, `cancelled` |
| `budget` | angka | Tidak | Anggaran dalam rupiah, minimal 0 |
| `spent` | angka | - | Total pengeluaran, dihitung otomatis dari `expenses` |

### Menambah event

`POST /api/events`

Membuat event baru.

**Body:**

```json
{
  "name": "Info Session",
  "period": "2026/2027",
  "start_date": "2027-01-23",
  "end_date": "2027-01-23",
  "location": "Auditorium",
  "pic": "Nadia",
  "status": "planned",
  "budget": 1500000
}
```

**Output: `201 Created`**

```json
{
  "id": 1,
  "name": "Info Session",
  "period": "2026/2027",
  "start_date": "2027-01-23",
  "end_date": "2027-01-23",
  "location": "Auditorium",
  "pic": "Nadia",
  "status": "planned",
  "budget": 1500000,
  "spent": 0
}
```

### Menampilkan semua event

`GET /api/events`

Diurutkan dari tanggal mulai terdekat. Pada contoh ini, event sudah punya satu pengeluaran sebesar 150000. Jika belum ada event, output-nya `[]`.

**Output: `200 OK`**

```json
[
  {
    "id": 1,
    "name": "Info Session",
    "period": "2026/2027",
    "start_date": "2027-01-23",
    "end_date": "2027-01-23",
    "location": "Auditorium",
    "pic": "Nadia",
    "status": "planned",
    "budget": 1500000,
    "spent": 150000
  }
]
```

### Menampilkan satu event

`GET /api/events/{id}`

Mengambil event berdasarkan `id`.

Contoh: `GET /api/events/1`

**Output: `200 OK`**

```json
{
  "id": 1,
  "name": "Info Session",
  "period": "2026/2027",
  "start_date": "2027-01-23",
  "end_date": "2027-01-23",
  "location": "Auditorium",
  "pic": "Nadia",
  "status": "planned",
  "budget": 1500000,
  "spent": 150000
}
```

### Mengubah event

`PUT /api/events/{id}`

Mengganti seluruh data event. Kirim semua field; `spent` tidak perlu dikirim.

Contoh: `PUT /api/events/1`

**Body:**

```json
{
  "name": "Info Session",
  "period": "2026/2027",
  "start_date": "2027-01-23",
  "end_date": "2027-01-23",
  "location": "Auditorium",
  "pic": "Nadia",
  "status": "ongoing",
  "budget": 2000000
}
```

**Output: `200 OK`**

```json
{
  "id": 1,
  "name": "Info Session",
  "period": "2026/2027",
  "start_date": "2027-01-23",
  "end_date": "2027-01-23",
  "location": "Auditorium",
  "pic": "Nadia",
  "status": "ongoing",
  "budget": 2000000,
  "spent": 150000
}
```

### Menghapus event

`DELETE /api/events/{id}`

Menghapus event beserta semua tugasnya. Event yang masih punya pengeluaran tidak bisa dihapus.

Contoh: `DELETE /api/events/1`

**Output: `204 No Content`**

Tidak ada isi.

**Jika event masih punya pengeluaran: `409 Conflict`**

```json
{
  "error": "Event masih punya pengeluaran. Hapus pengeluarannya dulu atau ubah status menjadi cancelled"
}
```

## Tasks

Menyimpan tugas dan deadline dari sebuah event.

| Field | Tipe | Wajib | Keterangan |
| --- | --- | --- | --- |
| `id` | angka | - | Dibuat otomatis |
| `event_id` | angka | Ya | `id` event yang sudah ada |
| `title` | teks | Ya | Nama tugas |
| `pic` | teks | Tidak | Penanggung jawab |
| `due_date` | tanggal | Ya | Deadline |
| `status` | teks | Tidak | `todo` (bawaan), `doing`, `done` |

### Menambah tugas

`POST /api/tasks`

Membuat tugas untuk sebuah event.

**Body:**

```json
{
  "event_id": 1,
  "title": "Gladi",
  "pic": "Raka",
  "due_date": "2027-01-22",
  "status": "todo"
}
```

**Output: `201 Created`**

```json
{
  "id": 1,
  "event_id": 1,
  "title": "Gladi",
  "pic": "Raka",
  "due_date": "2027-01-22",
  "status": "todo"
}
```

### Menampilkan tugas

`GET /api/tasks?event_id={id}`

Diurutkan dari deadline terdekat. Tanpa `?event_id`, semua tugas ditampilkan. Jika tidak ada tugas, output-nya `[]`.

Contoh: `GET /api/tasks?event_id=1`

**Output: `200 OK`**

```json
[
  {
    "id": 1,
    "event_id": 1,
    "title": "Gladi",
    "pic": "Raka",
    "due_date": "2027-01-22",
    "status": "todo"
  }
]
```

### Menampilkan satu tugas

`GET /api/tasks/{id}`

Mengambil tugas berdasarkan `id`.

Contoh: `GET /api/tasks/1`

**Output: `200 OK`**

```json
{
  "id": 1,
  "event_id": 1,
  "title": "Gladi",
  "pic": "Raka",
  "due_date": "2027-01-22",
  "status": "todo"
}
```

### Mengubah tugas

`PUT /api/tasks/{id}`

Mengganti seluruh data tugas. Kirim semua field.

Contoh: `PUT /api/tasks/1`

**Body:**

```json
{
  "event_id": 1,
  "title": "Gladi",
  "pic": "Raka",
  "due_date": "2027-01-22",
  "status": "done"
}
```

**Output: `200 OK`**

```json
{
  "id": 1,
  "event_id": 1,
  "title": "Gladi",
  "pic": "Raka",
  "due_date": "2027-01-22",
  "status": "done"
}
```

### Menghapus tugas

`DELETE /api/tasks/{id}`

Menghapus tugas.

Contoh: `DELETE /api/tasks/1`

**Output: `204 No Content`**

Tidak ada isi.

## Expenses

Menyimpan pengeluaran dari sebuah event. Totalnya muncul sebagai `spent` di data event.

| Field | Tipe | Wajib | Keterangan |
| --- | --- | --- | --- |
| `id` | angka | - | Dibuat otomatis |
| `event_id` | angka | Ya | `id` event yang sudah ada |
| `description` | teks | Ya | Keterangan pengeluaran |
| `amount` | angka | Ya | Nominal rupiah, harus lebih dari 0 |
| `spent_on` | tanggal | Ya | Tanggal pengeluaran |
| `paid_by` | teks | Tidak | Orang yang membayar |

### Menambah pengeluaran

`POST /api/expenses`

Mencatat pengeluaran untuk sebuah event.

**Body:**

```json
{
  "event_id": 1,
  "description": "Cetak poster",
  "amount": 150000,
  "spent_on": "2026-12-28",
  "paid_by": "Raka"
}
```

**Output: `201 Created`**

```json
{
  "id": 1,
  "event_id": 1,
  "description": "Cetak poster",
  "amount": 150000,
  "spent_on": "2026-12-28",
  "paid_by": "Raka"
}
```

### Menampilkan pengeluaran

`GET /api/expenses?event_id={id}`

Diurutkan dari tanggal terlama. Tanpa `?event_id`, semua pengeluaran ditampilkan. Jika tidak ada pengeluaran, output-nya `[]`.

Contoh: `GET /api/expenses?event_id=1`

**Output: `200 OK`**

```json
[
  {
    "id": 1,
    "event_id": 1,
    "description": "Cetak poster",
    "amount": 150000,
    "spent_on": "2026-12-28",
    "paid_by": "Raka"
  }
]
```

### Menampilkan satu pengeluaran

`GET /api/expenses/{id}`

Mengambil pengeluaran berdasarkan `id`.

Contoh: `GET /api/expenses/1`

**Output: `200 OK`**

```json
{
  "id": 1,
  "event_id": 1,
  "description": "Cetak poster",
  "amount": 150000,
  "spent_on": "2026-12-28",
  "paid_by": "Raka"
}
```

### Mengubah pengeluaran

`PUT /api/expenses/{id}`

Mengganti seluruh data pengeluaran. Kirim semua field.

Contoh: `PUT /api/expenses/1`

**Body:**

```json
{
  "event_id": 1,
  "description": "Cetak poster",
  "amount": 175000,
  "spent_on": "2026-12-28",
  "paid_by": "Raka"
}
```

**Output: `200 OK`**

```json
{
  "id": 1,
  "event_id": 1,
  "description": "Cetak poster",
  "amount": 175000,
  "spent_on": "2026-12-28",
  "paid_by": "Raka"
}
```

### Menghapus pengeluaran

`DELETE /api/expenses/{id}`

Menghapus pengeluaran. Nilai `spent` pada event ikut berkurang.

Contoh: `DELETE /api/expenses/1`

**Output: `204 No Content`**

Tidak ada isi.

## Output error

Semua error dari handler memakai bentuk yang sama:

```json
{
  "error": "Data tidak ditemukan"
}
```

| Status | Arti |
| --- | --- |
| 400 | Data yang dikirim salah atau tidak lengkap |
| 404 | Data dengan `id` tersebut tidak ada |
| 409 | Event tidak bisa dihapus karena masih punya pengeluaran |
| 500 | Kesalahan server atau database. Detailnya muncul di terminal backend |

Contoh penyebab dan pesannya:

| Penyebab | Request | Status | Isi `error` |
| --- | --- | --- | --- |
| Isian wajib kosong | `POST /api/events` | 400 | `name dan period wajib diisi` |
| Tanggal salah format | `POST /api/tasks` | 400 | `due_date harus berformat YYYY-MM-DD` |
| Event tidak ada | `POST /api/tasks` | 400 | `Event dengan event_id tersebut tidak ada` |
| Nominal nol | `POST /api/expenses` | 400 | `amount harus lebih dari 0` |
| Status tidak dikenal | `POST /api/tasks` | 400 | `status harus todo, doing, atau done` |
| JSON rusak | `POST /api/events` | 400 | `Format JSON tidak valid` |
| ID bukan angka | `GET /api/events/abc` | 400 | `ID harus berupa angka` |
| Data tidak ada | `GET /api/events/99` | 404 | `Data tidak ditemukan` |
| Event masih punya pengeluaran | `DELETE /api/events/1` | 409 | `Event masih punya pengeluaran. Hapus pengeluarannya dulu atau ubah status menjadi cancelled` |

Alamat yang tidak terdaftar (404) dan method yang tidak didukung (405) dijawab Go dengan teks biasa, bukan JSON.

## Mencoba dari terminal

Perintah ini untuk terminal Linux, macOS, atau Git Bash. Jalankan backend lebih dulu dengan `go run .`.

```bash
# Menambah event
curl -X POST http://localhost:8080/api/events \
  -H "Content-Type: application/json" \
  -d '{"name":"Info Session","period":"2026/2027","start_date":"2027-01-23","end_date":"2027-01-23","budget":1500000}'

# Menampilkan semua event
curl http://localhost:8080/api/events

# Menghapus event dengan id 1
curl -X DELETE http://localhost:8080/api/events/1
```

## Memanggil dari Next.js

```js
const API = "http://localhost:8080/api";

export async function getEvents() {
  const res = await fetch(`${API}/events`, { cache: "no-store" });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

export async function createEvent(event) {
  const res = await fetch(`${API}/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(event),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}
```

Untuk `DELETE` yang berhasil, jangan panggil `res.json()` karena responsnya kosong. Cukup periksa `res.ok`.

Frontend harus berjalan di alamat yang sama dengan `WEB_ORIGIN` di `.env`, yaitu `http://localhost:3000`. Jika berbeda, browser akan memblokir permintaannya (error CORS).
