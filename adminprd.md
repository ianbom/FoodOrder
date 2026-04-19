# Product Requirements Document
## Website Pemesanan Makanan — Panel Admin

**Versi:** 1.0  
**Tanggal:** April 2026  
**Stack:** Laravel · Inertia.js · React · TypeScript  
**Tema:** Brown Aesthetic  
**Dokumen Terkait:** PRD-RestaurantOrdering.md (Alur Pelanggan)

---

## 1. Ringkasan

Panel Admin adalah antarmuka berbasis web yang digunakan oleh staf internal restoran untuk mengelola seluruh operasional sistem pemesanan. Terdapat tiga peran utama: **Admin** (akses penuh), **Kasir** (fokus pembayaran & order), dan **Dapur** (fokus status persiapan). Dokumen ini mencakup dua area utama:

1. **Manajemen Data** — CRUD penuh untuk semua entitas database (users, tables, categories, products, product images, orders, order items)
2. **Pengelolaan Pembayaran** — dashboard kasir untuk memantau dan memproses pembayaran pelanggan secara real-time

---

## 2. Peran & Hak Akses

| Fitur | Admin | Kasir | Dapur |
|---|---|---|---|
| Manajemen Users | ✅ | ❌ | ❌ |
| Manajemen Meja | ✅ | ✅ (lihat) | ❌ |
| Manajemen Kategori | ✅ | ❌ | ❌ |
| Manajemen Produk | ✅ | ❌ | ❌ |
| Manajemen Gambar Produk | ✅ | ❌ | ❌ |
| Lihat semua Order | ✅ | ✅ | ✅ |
| Konfirmasi pembayaran kasir | ✅ | ✅ | ❌ |
| Batalkan order | ✅ | ✅ | ❌ |
| Update status dapur | ✅ | ❌ | ✅ |
| Laporan & Rekap | ✅ | ✅ (terbatas) | ❌ |

Middleware Laravel `role` diterapkan per route group. Role disimpan di kolom `Users.role` dengan nilai `admin | cashier | kitchen`.

---

## 3. Desain & Tema Panel Admin

### 3.1 Layout Utama

```
┌─────────────────────────────────────────────────────┐
│ Sidebar (fixed, 240px)  │  Main Content Area         │
│                         │                            │
│  Logo + Nama Restoran   │  Topbar (breadcrumb + user)│
│  ─────────────────────  │  ──────────────────────────│
│  • Dashboard            │                            │
│  • Pesanan              │  [Page Content]            │
│    - Aktif              │                            │
│    - Riwayat            │                            │
│  • Pembayaran           │                            │
│  • Menu                 │                            │
│    - Kategori           │                            │
│    - Produk             │                            │
│  • Meja                 │                            │
│  • Pengguna             │                            │
│  • Laporan              │                            │
│                         │                            │
│  [Avatar + Nama User]   │                            │
│  [Logout]               │                            │
└─────────────────────────────────────────────────────┘
```

### 3.2 Palet Warna Admin

Konsisten dengan tema brown pelanggan, dengan penyesuaian untuk kepadatan informasi yang lebih tinggi:

| Token | Hex | Penggunaan |
|---|---|---|
| `brown-950` | `#1C0F06` | Sidebar background |
| `brown-900` | `#2C1A0E` | Sidebar item hover |
| `brown-400` | `#B8864E` | Sidebar active item, accent |
| `brown-200` | `#E8CFA0` | Sidebar teks aktif |
| `brown-100` | `#F4E8D0` | Badge, tag |
| `brown-50` | `#FAF4EC` | Page background |
| `cream` | `#FFFDF9` | Card & table background |
| `green-600` | `#16A34A` | Badge: paid, available |
| `yellow-500` | `#EAB308` | Badge: pending, preparing |
| `red-600` | `#DC2626` | Badge: failed, cancelled |
| `blue-600` | `#2563EB` | Badge: confirmed, info |

### 3.3 Komponen Berulang

- **DataTable:** sortable, searchable, dengan pagination — komponen tunggal yang digunakan di semua halaman daftar
- **StatusBadge:** pill berwarna untuk status order, pembayaran, ketersediaan
- **ConfirmDialog:** modal konfirmasi sebelum aksi destruktif (hapus, batalkan)
- **Toast Notification:** feedback aksi sukses/gagal muncul di pojok kanan atas
- **PageHeader:** judul halaman + breadcrumb + tombol aksi utama (konsisten di semua halaman)

---

## 4. Arsitektur Teknis

### 4.1 Struktur Halaman Admin

```
resources/js/Pages/Admin/
├── Dashboard/
│   └── Index.tsx                  # Ringkasan metrik & aktivitas terkini
├── Orders/
│   ├── Index.tsx                  # Daftar semua pesanan
│   ├── Active.tsx                 # Pesanan aktif (real-time)
│   └── Show.tsx                   # Detail satu pesanan
├── Payment/
│   ├── Index.tsx                  # Dashboard pembayaran kasir
│   └── Verify.tsx                 # Konfirmasi pembayaran tunai
├── Menu/
│   ├── Categories/
│   │   ├── Index.tsx
│   │   ├── Create.tsx
│   │   └── Edit.tsx
│   └── Products/
│       ├── Index.tsx
│       ├── Create.tsx
│       └── Edit.tsx
├── Tables/
│   ├── Index.tsx
│   ├── Create.tsx
│   └── Edit.tsx
├── Users/
│   ├── Index.tsx
│   ├── Create.tsx
│   └── Edit.tsx
└── Reports/
    └── Index.tsx
```

### 4.2 Route Group Admin

```php
// routes/web.php
Route::prefix('admin')->middleware(['auth', 'role:admin,cashier,kitchen'])->group(function () {

    Route::get('/dashboard', [DashboardController::class, 'index']);

    // Orders
    Route::resource('orders', OrderController::class)->only(['index', 'show', 'destroy']);
    Route::patch('orders/{order}/status',  [OrderController::class, 'updateStatus']);
    Route::patch('orders/{order}/payment', [OrderController::class, 'updatePayment']);

    // Payment
    Route::get('payment',           [PaymentController::class, 'index']);
    Route::post('payment/{order}/confirm', [PaymentController::class, 'confirm']);
    Route::post('payment/{order}/cancel',  [PaymentController::class, 'cancel']);

    // Menu — admin only
    Route::middleware('role:admin')->group(function () {
        Route::resource('categories', CategoryController::class);
        Route::resource('products',   ProductController::class);
        Route::post('products/{product}/images',        [ProductImageController::class, 'store']);
        Route::delete('products/{product}/images/{image}', [ProductImageController::class, 'destroy']);
        Route::patch('products/{product}/images/{image}/primary', [ProductImageController::class, 'setPrimary']);
    });

    // Tables
    Route::resource('tables', TableController::class);

    // Users — admin only
    Route::middleware('role:admin')->resource('users', UserController::class);

    // Reports — admin & cashier
    Route::middleware('role:admin,cashier')->get('reports', [ReportController::class, 'index']);
});
```

---

## 5. Halaman Dashboard

**Route:** `GET /admin/dashboard`  
**Inertia Page:** `Admin/Dashboard/Index.tsx`  
**Akses:** Admin, Kasir, Dapur

### 5.1 Metrik Kartu (Atas)

Empat kartu ringkasan yang diperbarui saat halaman di-refresh:

| Kartu | Data | Warna Aksen |
|---|---|---|
| Pesanan Hari Ini | Total order masuk hari ini | `brown-400` |
| Menunggu Pembayaran | Order `payment_status = unpaid` | `yellow-500` |
| Pendapatan Hari Ini | Sum `total_amount` where `paid_at` = today | `green-600` |
| Meja Aktif | Count meja berstatus `occupied` | `blue-600` |

### 5.2 Konten Utama

- **Pesanan Terbaru:** tabel 10 baris terakhir dengan kolom kode order, nomor meja, total, status bayar, waktu
- **Order Aktif per Meja:** grid visual meja — tiap kotak meja berwarna sesuai statusnya (hijau = available, kuning = occupied, abu = reserved)
- **Aktivitas Terkini:** feed kronologis (order masuk, pembayaran dikonfirmasi, order selesai)

---

## 6. Manajemen Pesanan

### 6.1 Daftar Pesanan

**Route:** `GET /admin/orders`  
**Inertia Page:** `Admin/Orders/Index.tsx`  
**Akses:** Admin, Kasir, Dapur

**DataTable kolom:**

| Kolom | Keterangan |
|---|---|
| Kode Order | `#ORD-A1-001`, link ke detail |
| Nomor Meja | |
| Items | Jumlah item |
| Total | Format rupiah |
| Metode Bayar | Badge: Midtrans / Kasir |
| Status Bayar | Badge berwarna |
| Status Order | Badge berwarna |
| Waktu Pesan | Relative time (contoh: "5 menit lalu") |
| Aksi | Lihat detail, batalkan |

**Filter & Search:**
- Filter status pembayaran: Semua / Belum Bayar / Lunas / Gagal
- Filter status order: Semua / Pending / Confirmed / Preparing / Ready / Completed / Cancelled
- Filter metode bayar: Semua / Midtrans / Kasir
- Filter tanggal: date range picker
- Search: kode order, nomor meja

### 6.2 Detail Pesanan

**Route:** `GET /admin/orders/{order}`  
**Inertia Page:** `Admin/Orders/Show.tsx`  
**Akses:** Admin, Kasir, Dapur

**Konten:**

*Informasi Order:*
- Kode order, tanggal & waktu pesan
- Nomor meja
- Catatan order umum
- Email & nomor WA pelanggan (jika ada)

*Status Tracker (visual timeline):*
```
Pending → Confirmed → Preparing → Ready → Completed
```
Setiap tahap menampilkan timestamp jika sudah terlewati.

*Tabel Item Pesanan:*
- Nama produk, harga satuan, quantity, subtotal, catatan item

*Ringkasan Harga:*
- Subtotal, pajak, total

*Panel Aksi (sesuai peran):*
- Admin/Kasir: tombol konfirmasi pembayaran, batalkan order
- Dapur: dropdown update status (Confirmed → Preparing → Ready → Completed)
- Kirim ulang notifikasi (email/WA) jika sudah paid

---

## 7. Dashboard Pembayaran Kasir

Ini adalah halaman utama yang digunakan kasir sehari-hari. Dirancang untuk efisiensi — semua aksi pembayaran dapat dilakukan dari satu layar tanpa perlu navigasi.

**Route:** `GET /admin/payment`  
**Inertia Page:** `Admin/Payment/Index.tsx`  
**Akses:** Admin, Kasir

### 7.1 Layout Halaman

```
┌─────────────────────────────────────────────────────────────┐
│  DASHBOARD PEMBAYARAN                          [Refresh] [⟳] │
│  Hari ini: 12 pesanan · Rp 1.240.000 terkumpul              │
├───────────────────────┬─────────────────────────────────────┤
│  ANTRIAN PEMBAYARAN   │  DETAIL PESANAN                      │
│  (Panel Kiri)         │  (Panel Kanan — muncul saat dipilih) │
│                       │                                      │
│  [Filter Tab]         │  #ORD-A1-003                         │
│  Kasir | Midtrans     │  Meja A1 · 3 item · Rp 75.000        │
│                       │                                      │
│  ┌─────────────────┐  │  Item:                               │
│  │ #ORD-A1-003 🔴  │  │  · Nasi Goreng Spesial x1 — 35.000  │
│  │ Meja A1         │  │  · Es Teh Manis x2 — 20.000         │
│  │ Rp 75.000       │  │  · Air Mineral x1 — 8.000            │
│  │ Kasir · 5 mnt   │  │                                      │
│  └─────────────────┘  │  Subtotal: Rp 63.000                 │
│                       │  PPN 11%:  Rp 6.930                  │
│  ┌─────────────────┐  │  Total:    Rp 75.000 (dibulatkan)    │
│  │ #ORD-B2-007 🟡  │  │                                      │
│  │ Meja B2         │  │  Kontak: -                           │
│  │ Rp 120.000      │  │                                      │
│  │ Midtrans · 2mnt │  │  ┌──────────────────────────────┐   │
│  └─────────────────┘  │  │  ✅ KONFIRMASI PEMBAYARAN     │   │
│                       │  │     (hanya tampil utk kasir)  │   │
│  [+ 8 pesanan lain]   │  └──────────────────────────────┘   │
│                       │  ┌──────────────────────────────┐   │
│                       │  │  ✖ BATALKAN PESANAN           │   │
│                       │  └──────────────────────────────┘   │
└───────────────────────┴─────────────────────────────────────┘
```

### 7.2 Panel Kiri — Antrian Pembayaran

**Tab filter:**
- **Bayar Kasir** — order `payment_method = cashier` dan `payment_status = unpaid`
- **Midtrans Pending** — order `payment_method = midtrans` dan `payment_status = unpaid`
- **Semua Aktif** — semua order yang belum completed/cancelled

**Setiap kartu antrian menampilkan:**
- Kode order (bold)
- Ikon indikator status: 🔴 belum bayar, 🟡 menunggu konfirmasi Midtrans, 🟢 lunas
- Nomor meja
- Total pembayaran
- Metode bayar (badge kecil)
- Waktu relatif sejak order masuk

**Urutan:** FIFO — order terlama di atas

**Auto-refresh:** Panel kiri melakukan polling setiap 30 detik via `Inertia.reload()` untuk menampilkan order baru tanpa reload manual.

### 7.3 Panel Kanan — Detail & Aksi

Muncul saat kasir mengklik salah satu kartu di panel kiri.

**Konten:**
- Header: kode order + nomor meja + waktu masuk
- Tabel item: nama produk, quantity, harga, catatan
- Ringkasan harga: subtotal, pajak, total
- Data kontak pelanggan (email / WA) jika ada
- Midtrans payment link (jika metode Midtrans) — tombol salin atau buka

**Aksi untuk order `payment_method = cashier`, `payment_status = unpaid`:**

Tombol **Konfirmasi Pembayaran Tunai** (hijau, full-width):
- Klik → muncul `ConfirmDialog`: *"Konfirmasi bahwa pelanggan telah membayar Rp 75.000 secara tunai?"*
- Konfirmasi → `POST /admin/payment/{order}/confirm`
- Backend: update `payment_status = paid`, `paid_at = now()`
- Trigger notifikasi email & WA (jika ada kontak)
- Panel kanan menampilkan badge "Lunas" + waktu konfirmasi
- Kartu di panel kiri otomatis hilang dari antrian

**Aksi untuk order `payment_method = midtrans`:**
- Tampilkan status Midtrans terkini (realtime dari webhook)
- Jika masih pending: tombol **Salin Link Pembayaran** (untuk dibagikan ke pelanggan jika perlu)
- Jika sudah paid via webhook: tampilkan badge "Lunas via Midtrans" — tidak perlu aksi manual

**Aksi batalkan (semua metode, selama belum paid):**

Tombol **Batalkan Pesanan** (merah, outline):
- Klik → `ConfirmDialog` dengan input alasan pembatalan (opsional)
- Konfirmasi → `POST /admin/payment/{order}/cancel`
- Backend: update `status = cancelled`, `payment_status` tetap `unpaid`

### 7.4 Backend Endpoint Pembayaran

```
POST /admin/payment/{order}/confirm
Body: {}
Validasi:
  - Order harus payment_method = cashier
  - Order harus payment_status = unpaid
  - Order harus status != cancelled
Response: redirect back dengan flash success

POST /admin/payment/{order}/cancel
Body: { reason?: string }
Validasi:
  - Order harus payment_status != paid
Response: redirect back dengan flash success
```

```php
// App/Http/Controllers/Admin/PaymentController.php

public function confirm(Order $order): RedirectResponse
{
    abort_if($order->payment_method !== 'cashier', 403);
    abort_if($order->payment_status === 'paid', 422, 'Order sudah dibayar.');

    $order->update([
        'payment_status' => 'paid',
        'paid_at'        => now(),
        'status'         => 'confirmed',
    ]);

    event(new OrderPaid($order));  // trigger notifikasi

    return back()->with('success', 'Pembayaran dikonfirmasi.');
}

public function cancel(Order $order, Request $request): RedirectResponse
{
    abort_if($order->payment_status === 'paid', 422, 'Order sudah lunas, tidak dapat dibatalkan.');

    $order->update([
        'status'          => 'cancelled',
        'cancellation_reason' => $request->reason,
    ]);

    return back()->with('success', 'Pesanan dibatalkan.');
}
```

---

## 8. Manajemen Meja

**Route prefix:** `/admin/tables`  
**Inertia Pages:** `Admin/Tables/`  
**Akses:** Admin (CRUD), Kasir (Read)

### 8.1 Daftar Meja

**DataTable kolom:** Nomor Meja, Kapasitas, Status, Tanggal Dibuat, Aksi

**Visual tambahan di atas tabel:**  
Grid visual meja restoran — tiap sel berwarna sesuai status. Berguna untuk overview cepat denah meja.

**Filter:** Status (Semua / Available / Occupied / Reserved)

### 8.2 Tambah / Edit Meja

**Form field:**

| Field | Tipe | Validasi |
|---|---|---|
| Nomor Meja | Text | Required, unik, max 10 karakter |
| Kapasitas | Number | Required, min 1, max 20 |
| Status | Select | Required: available / occupied / reserved |

---

## 9. Manajemen Kategori

**Route prefix:** `/admin/categories`  
**Inertia Pages:** `Admin/Menu/Categories/`  
**Akses:** Admin only

### 9.1 Daftar Kategori

**DataTable kolom:** Nama, Slug, Urutan Tampil, Status Aktif, Jumlah Produk, Aksi

**Fitur drag-and-drop:** Baris kategori dapat di-drag untuk mengubah `sort_order` secara visual. Perubahan disimpan via `PATCH /admin/categories/reorder`.

### 9.2 Tambah / Edit Kategori

**Form field:**

| Field | Tipe | Validasi |
|---|---|---|
| Nama Kategori | Text | Required, max 100 karakter |
| Slug | Text | Auto-generate dari nama, dapat diedit manual, unik |
| Urutan Tampil | Number | Default: 0 |
| Status Aktif | Toggle | Default: aktif |

---

## 10. Manajemen Produk

**Route prefix:** `/admin/products`  
**Inertia Pages:** `Admin/Menu/Products/`  
**Akses:** Admin only

### 10.1 Daftar Produk

**DataTable kolom:** Foto (thumbnail), Nama, Kategori, Harga, Tersedia, Tanggal Dibuat, Aksi

**Filter:** Kategori, Status Tersedia (Semua / Tersedia / Habis)  
**Search:** Nama produk

### 10.2 Form Tambah / Edit Produk

**Form field:**

| Field | Tipe | Validasi |
|---|---|---|
| Nama Produk | Text | Required, max 150 karakter |
| Kategori | Select (FK) | Required |
| Deskripsi | Textarea | Opsional, max 1000 karakter |
| Harga | Number (rupiah) | Required, min 0 |
| Tersedia | Toggle | Default: aktif |

**Section Upload Gambar (terpisah di bawah form utama):**

- Area drag-and-drop upload gambar (multiple files)
- Format diterima: JPG, PNG, WebP — maks 2MB per file
- Preview thumbnail setelah upload
- Tombol **Jadikan Utama** di setiap gambar (update `is_primary = true`, reset yang lain)
- Tombol hapus per gambar (dengan konfirmasi)
- Drag-and-drop untuk mengubah urutan (`sort_order`)

**Backend endpoint gambar:**
```
POST   /admin/products/{product}/images              → upload gambar baru
DELETE /admin/products/{product}/images/{image}      → hapus gambar
PATCH  /admin/products/{product}/images/{image}/primary → jadikan utama
PATCH  /admin/products/{product}/images/reorder      → simpan urutan baru
```

---

## 11. Manajemen Pengguna

**Route prefix:** `/admin/users`  
**Inertia Pages:** `Admin/Users/`  
**Akses:** Admin only

### 11.1 Daftar Pengguna

**DataTable kolom:** Nama, Email, Role, Tanggal Bergabung, Aksi

### 11.2 Tambah / Edit Pengguna

**Form field:**

| Field | Tipe | Validasi |
|---|---|---|
| Nama | Text | Required, max 100 karakter |
| Email | Email | Required, unik, max 150 karakter |
| Password | Password | Required saat buat, opsional saat edit (kosong = tidak ubah) |
| Konfirmasi Password | Password | Harus cocok jika diisi |
| Role | Select | Required: admin / cashier / kitchen |

**Proteksi:** Admin tidak dapat menghapus atau mengubah role akunnya sendiri.

---

## 12. Laporan

**Route:** `GET /admin/reports`  
**Inertia Page:** `Admin/Reports/Index.tsx`  
**Akses:** Admin, Kasir

### 12.1 Filter Laporan

- Range tanggal: Today / This Week / This Month / Custom Range
- Filter metode bayar: Semua / Midtrans / Kasir

### 12.2 Konten Laporan

**Metrik Ringkasan:**
- Total pendapatan periode
- Total pesanan selesai
- Rata-rata nilai per pesanan
- Metode pembayaran terpopuler

**Grafik Pendapatan:**
- Line chart — pendapatan harian selama periode dipilih
- Menggunakan Recharts

**Tabel Produk Terlaris:**
- Peringkat produk berdasarkan total quantity terjual
- Kolom: peringkat, nama produk, kategori, qty terjual, total pendapatan

**Tabel Rekap Order:**
- Semua order dalam periode yang dipilih
- Dapat diekspor ke CSV via `GET /admin/reports/export?from=...&to=...`

---

## 13. Perubahan Database

Satu kolom tambahan diperlukan pada tabel `Orders` untuk mencatat alasan pembatalan:

```sql
ALTER TABLE orders
  ADD COLUMN cancellation_reason TEXT NULL
    COMMENT 'Diisi saat order dibatalkan oleh kasir atau admin';
```

Schema tabel `Orders` final:

```dbml
Table Orders {
  id                   int           [primary key, increment]
  table_id             int           [ref: > Tables.id]
  order_code           varchar(30)   [unique, not null]
  customer_email       varchar(150)  [null]
  customer_phone       varchar(20)   [null]
  status               varchar(20)   [default: 'pending',
                                      note: 'pending | confirmed | preparing | ready | completed | cancelled']
  payment_method       varchar(20)   [note: 'midtrans | cashier']
  payment_status       varchar(20)   [default: 'unpaid',
                                      note: 'unpaid | paid | failed | refunded']
  subtotal             decimal(12,2) [default: 0]
  tax                  decimal(12,2) [default: 0]
  total_amount         decimal(12,2) [default: 0]
  midtrans_order_id    varchar(100)
  midtrans_token       varchar(255)
  snap_url             text
  notes                text
  cancellation_reason  text          [null]
  ordered_at           timestamp     [default: `now()`]
  paid_at              timestamp     [null]
  completed_at         timestamp     [null]
}
```

---

## 14. Keamanan & Validasi

- **Autentikasi:** Laravel Breeze / Fortify — session based
- **Otorisasi:** Middleware `role` custom + Laravel Gates untuk aksi sensitif
- **CSRF:** Semua form POST/PATCH/DELETE dilindungi token CSRF (otomatis via Inertia)
- **Upload gambar:** Validasi tipe MIME di sisi server (bukan hanya ekstensi), simpan di `storage/app/public/products/`
- **Input sanitasi:** Semua input teks di-escape sebelum disimpan
- **Rate limiting:** Route `/admin/payment/*/confirm` dibatasi 30 request/menit per user

---

## 15. Kriteria Penerimaan

### AC-08: Autentikasi Admin
- User dengan role valid dapat login dan mengakses panel admin
- User tanpa role atau pelanggan tidak dapat mengakses `/admin/*`
- Setiap role hanya dapat mengakses halaman yang sesuai hak aksesnya

### AC-09: Manajemen Meja
- Admin dapat membuat, mengedit, dan menghapus meja
- Meja yang sedang memiliki order aktif tidak dapat dihapus

### AC-10: Manajemen Kategori & Produk
- Admin dapat melakukan CRUD penuh pada kategori dan produk
- Urutan kategori dapat diubah via drag-and-drop
- Gambar produk dapat diupload, diurutkan, dan dihapus

### AC-11: Dashboard Pembayaran
- Kasir dapat melihat semua order yang menunggu pembayaran
- Konfirmasi pembayaran tunai mengupdate status dan mengirim notifikasi
- Panel kiri auto-refresh setiap 30 detik
- Order Midtrans yang sudah paid via webhook tidak bisa dikonfirmasi manual

### AC-12: Pembatalan Order
- Order yang sudah paid tidak dapat dibatalkan
- Alasan pembatalan tersimpan di database

### AC-13: Laporan
- Laporan menampilkan data akurat sesuai filter tanggal
- Export CSV berisi semua kolom yang relevan

---

## 16. Out of Scope

- Manajemen stok / inventory produk
- Notifikasi push (browser push notification) untuk kasir/dapur
- Integrasi printer struk thermal
- Multi-branch / multi-outlet
- Diskon, voucher, dan promo
- Mobile app native (iOS/Android)