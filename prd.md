# Product Requirements Document
## Website Pemesanan Makanan — Alur Pelanggan

**Versi:** 1.0  
**Tanggal:** April 2026  
**Stack:** Laravel · Inertia.js · React · TypeScript  
**Tema:** Brown Aesthetic  

---

## 1. Ringkasan Produk

Website pemesanan makanan berbasis meja (table-based ordering) yang memungkinkan pelanggan restoran memesan makanan dan minuman secara mandiri tanpa perlu interaksi langsung dengan staf. Pelanggan cukup membuka website, memasukkan nomor meja, memilih menu, lalu menyelesaikan pembayaran — baik melalui Midtrans maupun ke kasir secara langsung.

Tidak ada fitur login atau registrasi untuk pelanggan. Seluruh sesi pemesanan bersifat stateless dan berbasis nomor meja aktif.

---

## 2. Tujuan Produk

- Mempercepat proses pemesanan dan mengurangi antrean verbal ke pelayan
- Memberikan pengalaman memesan yang nyaman, visual, dan intuitif langsung dari meja
- Mendukung dua metode pembayaran: digital (Midtrans) dan tunai (kasir)
- Mengirimkan notifikasi konfirmasi pembayaran ke pelanggan via email dan WhatsApp

---

## 3. Pengguna

Dokumen ini berfokus pada satu jenis pengguna:

**Pelanggan** — tamu restoran yang duduk di meja, membuka website melalui browser smartphone atau tablet, dan melakukan pemesanan secara mandiri tanpa akun.

---

## 4. Desain & Tema

### 4.1 Filosofi Visual

Tema **Brown Aesthetic** — hangat, elegan, dan memberi kesan premium seperti suasana kafe atau restoran fine-casual. Mengutamakan kontras yang bersih, tipografi yang mudah dibaca, dan elemen visual yang tidak terlalu ramai.

### 4.2 Palet Warna

| Token | Hex | Penggunaan |
|---|---|---|
| `brown-950` | `#1C0F06` | Background gelap, teks pada surface terang |
| `brown-900` | `#2C1A0E` | Sidebar, navbar |
| `brown-800` | `#3E2410` | Section headers |
| `brown-700` | `#5C3317` | Primary button background |
| `brown-600` | `#7B4A22` | Primary button hover |
| `brown-400` | `#B8864E` | Accent, icon, badge |
| `brown-200` | `#E8CFA0` | Border, divider |
| `brown-100` | `#F4E8D0` | Card background, input background |
| `brown-50` | `#FAF4EC` | Page background |
| `cream` | `#FFFDF9` | Surface utama |

### 4.3 Tipografi

- **Font Heading:** `Playfair Display` (Google Fonts) — serif, berkesan premium
- **Font Body:** `Inter` — sans-serif, mudah dibaca di layar kecil
- **Ukuran dasar:** 16px body, 14px label/caption

### 4.4 Komponen UI

- Border radius konsisten: `rounded-xl` (12px) untuk card, `rounded-lg` (8px) untuk button/input
- Shadow: tipis dan hangat — `shadow-sm` dengan warna cokelat transparan
- Ikon: `Lucide React`
- Animasi: transisi halus `ease-in-out 200ms` pada hover dan state change
- Gambar produk: aspect ratio `4:3`, object-fit cover, dengan skeleton loader

---

## 5. Arsitektur Teknis

### 5.1 Stack

| Layer | Teknologi |
|---|---|
| Backend | Laravel 11 |
| Frontend Bridge | Inertia.js v2 |
| Frontend UI | React 18 + TypeScript |
| Styling | Tailwind CSS v3 |
| Komponen UI | shadcn/ui (dikustomisasi tema brown) |
| Payment Gateway | Midtrans Snap |
| Notifikasi | Laravel Mail (SMTP) + Fonnte/WA Gateway API |
| Database | MySQL 8 |
| State Management | Zustand (cart state di sisi klien) |

### 5.2 Struktur Halaman (Inertia Pages)

```
resources/js/Pages/
├── Customer/
│   ├── TableEntry.tsx       # Halaman masukkan nomor meja
│   ├── Menu/
│   │   ├── Index.tsx        # Halaman menu utama
│   │   └── ProductDetail.tsx # Modal/drawer detail produk
│   ├── Cart/
│   │   └── Index.tsx        # Halaman keranjang
│   ├── Order/
│   │   ├── Checkout.tsx     # Form kontak + pilih metode bayar
│   │   ├── PaymentPending.tsx
│   │   └── Confirmation.tsx # Halaman sukses
│   └── Payment/
│       └── Status.tsx       # Cek status pembayaran Midtrans
```

---

## 6. Database Schema (Relevan Alur Pelanggan)

### 6.1 Perubahan pada Tabel `Orders`

Ditambahkan dua field baru untuk keperluan notifikasi:

```sql
ALTER TABLE orders
  ADD COLUMN customer_email  VARCHAR(150) NULL COMMENT 'Untuk notifikasi email Midtrans',
  ADD COLUMN customer_phone  VARCHAR(20)  NULL COMMENT 'Nomor WhatsApp (format: 628xxx)';
```

### 6.2 Schema Lengkap

```dbml
Table Tables {
  id            int           [primary key, increment]
  table_number  varchar(10)   [unique, not null]
  capacity      int           [default: 4]
  status        varchar(20)   [default: 'available', note: 'available | occupied | reserved']
  created_at    timestamp
  updated_at    timestamp
}

Table Categories {
  id            int           [primary key, increment]
  name          varchar(100)  [not null]
  slug          varchar(100)  [unique, not null]
  sort_order    int           [default: 0]
  is_active     boolean       [default: true]
}

Table Products {
  id            int           [primary key, increment]
  category_id   int           [ref: > Categories.id]
  name          varchar(150)  [not null]
  description   text
  price         decimal(10,2) [not null]
  is_available  boolean       [default: true]
  created_at    timestamp
  updated_at    timestamp
}

Table ProductImages {
  id            int           [primary key, increment]
  product_id    int           [ref: > Products.id]
  image_path    varchar(255)  [not null]
  is_primary    boolean       [default: false]
  sort_order    int           [default: 0]
}

Table Orders {
  id                  int           [primary key, increment]
  table_id            int           [ref: > Tables.id]
  order_code          varchar(30)   [unique, not null]
  customer_email      varchar(150)  [null, note: 'Opsional, untuk notifikasi Midtrans']
  customer_phone      varchar(20)   [null, note: 'Nomor WA format 628xxx']
  status              varchar(20)   [default: 'pending', note: 'pending | confirmed | preparing | ready | completed | cancelled']
  payment_method      varchar(20)   [note: 'midtrans | cashier']
  payment_status      varchar(20)   [default: 'unpaid', note: 'unpaid | paid | failed | refunded']
  subtotal            decimal(12,2) [default: 0]
  tax                 decimal(12,2) [default: 0]
  total_amount        decimal(12,2) [default: 0]
  midtrans_order_id   varchar(100)
  midtrans_token      varchar(255)
  snap_url            text
  notes               text
  ordered_at          timestamp     [default: `now()`]
  paid_at             timestamp
  completed_at        timestamp
}

Table OrderItems {
  id            int           [primary key, increment]
  order_id      int           [ref: > Orders.id]
  product_id    int           [ref: > Products.id]
  quantity      int           [default: 1]
  unit_price    decimal(10,2) [not null]
  subtotal      decimal(12,2) [not null]
  notes         text
}
```

---

## 7. Alur Pelanggan (User Flow)

### 7.1 Diagram Alur Keseluruhan

```
[Masuk Restoran & Duduk]
        │
        ▼
[Buka Website di Browser]
        │
        ▼
[Halaman: Masukkan Nomor Meja]
        │
        ├─ Nomor tidak valid → Tampilkan error
        │
        ▼
[Halaman: Menu]
        │
        ├─ Browse kategori & produk
        ├─ Tap produk → Detail + pilih quantity
        ├─ Tambah ke keranjang
        │
        ▼
[Floating Cart Button] → [Halaman: Keranjang]
        │
        ├─ Edit quantity / hapus item
        ├─ Tambah catatan per item
        │
        ▼
[Halaman: Checkout]
        │
        ├─ Isi email & nomor WA (opsional)
        ├─ Tambah catatan umum
        ├─ Pilih metode bayar:
        │       ├─ [Bayar via Midtrans] → Midtrans Snap Popup
        │       └─ [Bayar ke Kasir]    → Order dibuat, status unpaid
        │
        ▼ (jika Midtrans)
[Midtrans Snap Popup]
        │
        ├─ Bayar berhasil → Callback → [Halaman: Konfirmasi]
        ├─ Bayar gagal   → Tampilkan pesan gagal + retry
        └─ Ditutup       → Kembali ke checkout, order tetap pending
        │
        ▼
[Halaman: Konfirmasi Pesanan]
        │
        ├─ Tampilkan ringkasan order & kode pesanan
        └─ Notifikasi dikirim (email + WA jika diisi)
```

---

## 8. Spesifikasi Halaman

### 8.1 Halaman Masukkan Nomor Meja

**Route:** `/`  
**Inertia Page:** `Customer/TableEntry.tsx`

**Deskripsi:**  
Halaman pertama yang dilihat pelanggan. Bersih dan minimal — hanya berisi logo restoran, teks sambutan, dan input nomor meja.

**Elemen UI:**
- Logo restoran (tengah atas)
- Judul: *"Selamat Datang"* — font Playfair Display, cokelat tua
- Subjudul: *"Masukkan nomor meja Anda untuk mulai memesan"*
- Input field: nomor meja (placeholder: *"contoh: A1, B3, 5"*)
- Tombol: **Mulai Pesan** — background `brown-700`, teks putih
- Ilustrasi atau foto makanan sebagai background/hero (opsional, subtle opacity)

**Validasi:**
- Field tidak boleh kosong
- Nomor meja harus terdaftar dan berstatus `available` atau `occupied` di database
- Jika tidak valid: tampilkan pesan *"Nomor meja tidak ditemukan. Silakan cek kembali."*

**Behavior:**
- Saat submit berhasil, nomor meja dan `table_id` disimpan ke session Laravel
- Redirect ke halaman Menu

**Backend:**
```
POST /table/enter
Body: { table_number: string }
Response: redirect ke /menu atau error validation
```

---

### 8.2 Halaman Menu

**Route:** `/menu`  
**Inertia Page:** `Customer/Menu/Index.tsx`

**Deskripsi:**  
Halaman utama pemilihan menu. Menampilkan semua kategori dan produk yang tersedia. Layout dioptimalkan untuk mobile-first.

**Elemen UI:**

*Header:*
- Nama restoran + ikon meja kecil dengan nomor meja aktif (contoh: "Meja A1")
- Sticky di atas saat scroll

*Filter Kategori:*
- Tab horizontal scrollable di bawah header
- Setiap tab: nama kategori (contoh: Makanan Utama, Minuman, Dessert)
- Tab aktif: background `brown-700`, teks putih
- Tab nonaktif: background `brown-100`, teks `brown-800`
- Saat tab diklik, halaman smooth-scroll ke section kategori tersebut

*Daftar Produk (per kategori):*
- Grid 2 kolom di mobile, 3-4 kolom di tablet
- Setiap card produk menampilkan:
  - Foto produk (aspect ratio 4:3, rounded-xl)
  - Badge "Habis" jika `is_available = false` (overlay semi-transparan)
  - Nama produk (font 14px bold, cokelat tua)
  - Harga (font 14px, `brown-600`)
  - Tombol tambah `+` (ikon, `brown-700`) — langsung tambah 1 ke cart
  - Jika sudah di cart: tampilkan counter quantity inline di card

*Floating Cart Button:*
- Muncul setelah minimal 1 item ditambahkan
- Fixed di pojok kanan bawah
- Menampilkan ikon keranjang + jumlah item + total harga
- Background `brown-700`, shadow cokelat

**Behavior:**
- Tap pada card produk (selain tombol `+`) → buka `ProductDetail` sebagai bottom sheet / modal
- Cart state dikelola di sisi klien menggunakan Zustand
- Data menu di-load satu kali saat halaman pertama dibuka (via Inertia props)

**Backend:**
```
GET /menu
Inertia props: { categories: Category[], products: Product[], table: Table }
```

---

### 8.3 Modal Detail Produk

**Komponen:** `Customer/Menu/ProductDetail.tsx`  
**Tampilan:** Bottom sheet di mobile, modal center di desktop

**Elemen UI:**
- Gambar produk (hero, full-width di bottom sheet)
- Nama produk — Playfair Display, 20px
- Harga — cokelat, 18px bold
- Deskripsi produk — Inter, 14px, `brown-700`
- Galeri gambar (jika lebih dari 1 gambar) — horizontal scroll thumbnail
- Counter quantity: tombol `−`, angka quantity, tombol `+`
- Input teks: *"Catatan untuk item ini"* (opsional, contoh: "tanpa bawang")
- Tombol: **Tambah ke Pesanan** — full width, `brown-700`

**Behavior:**
- Tap di luar modal / swipe down → tutup modal
- Jika produk `is_available = false` → tombol disabled, tampilkan teks "Stok habis"

---

### 8.4 Halaman Keranjang

**Route:** `/cart`  
**Inertia Page:** `Customer/Cart/Index.tsx`

**Deskripsi:**  
Menampilkan semua item yang dipilih, dengan kemampuan edit sebelum checkout.

**Elemen UI:**
- Header: "Keranjang Pesanan" + ikon kembali ke menu
- List item pesanan, setiap baris berisi:
  - Foto produk (thumbnail 60×60px, rounded-lg)
  - Nama produk + catatan item (jika ada, italic abu-abu)
  - Harga satuan
  - Counter quantity (− / angka / +)
  - Ikon hapus (trash icon, `brown-400`)
- Input teks: *"Catatan untuk pesanan ini"* (opsional, global per order)
- Divider tipis `brown-200`

*Ringkasan Harga (sticky bottom):*
- Subtotal
- Pajak (PPN 11%)
- **Total**
- Tombol: **Lanjut ke Checkout** — full width, `brown-700`

**Behavior:**
- Jika keranjang kosong: tampilkan ilustrasi kosong + tombol "Lihat Menu"
- Perubahan quantity langsung update total secara real-time (state Zustand)
- Quantity minimum 1; jika dikurangi dari 1, item otomatis dihapus (dengan konfirmasi singkat)

---

### 8.5 Halaman Checkout

**Route:** `/checkout`  
**Inertia Page:** `Customer/Order/Checkout.tsx`

**Deskripsi:**  
Form ringkas untuk data kontak (opsional) dan pilihan metode pembayaran.

**Elemen UI:**

*Ringkasan Pesanan (collapsed, dapat di-expand):*
- Jumlah item + total harga
- Expand: tampilkan list item singkat

*Form Data Kontak (opsional):*
- Label: *"Untuk notifikasi status pesanan (opsional)"*
- Input Email (type email, placeholder: `email@contoh.com`)
- Input Nomor WhatsApp (type tel, placeholder: `08xxxxxxxxxx`)
  - Auto-format ke `628xxx` sebelum disimpan ke database
- Catatan kecil: *"Kami akan mengirimkan konfirmasi pembayaran ke kontak ini"*

*Pilihan Metode Pembayaran:*
- Dua opsi dalam bentuk card selectable:

  **Bayar Sekarang (Midtrans)**
  - Ikon kartu/dompet digital
  - Subjudul: "Transfer, QRIS, kartu kredit, e-wallet"
  - Border aktif: `brown-700`

  **Bayar ke Kasir**
  - Ikon kasir/uang tunai
  - Subjudul: "Bayar tunai atau debit di kasir"
  - Border aktif: `brown-700`

- Tombol: **Buat Pesanan** — full width, disabled sampai metode dipilih

**Validasi:**
- Metode pembayaran wajib dipilih
- Email divalidasi format jika diisi
- Nomor WA minimal 9 digit jika diisi

**Backend:**
```
POST /order
Body: {
  items: [{ product_id, quantity, unit_price, notes }],
  customer_email?: string,
  customer_phone?: string,   // disimpan dalam format 628xxx
  payment_method: 'midtrans' | 'cashier',
  notes?: string
}
Response (midtrans): { snap_token, snap_url, order_code }
Response (cashier):  { order_code, redirect: '/order/confirmation' }
```

---

### 8.6 Alur Pembayaran Midtrans

**Komponen:** Midtrans Snap.js (CDN)  
**Trigger:** Setelah order berhasil dibuat dan `snap_token` diterima

**Alur:**
1. Order dibuat di backend → Midtrans API dipanggil dengan `customer_email` dan `customer_phone` (sebagai `customer_details`)
2. Backend menerima `snap_token` dan `order_id` dari Midtrans
3. Frontend membuka Midtrans Snap popup menggunakan token
4. Pelanggan menyelesaikan pembayaran di dalam popup

**Skenario Hasil:**

| Hasil | Behavior Frontend |
|---|---|
| Pembayaran berhasil | `onSuccess` callback → redirect ke `/order/confirmation?code={order_code}` |
| Pembayaran gagal | `onError` callback → tampilkan toast error + opsi coba lagi |
| Popup ditutup | `onClose` callback → kembali ke halaman checkout, order tetap `pending` |

**Webhook Midtrans (Backend):**
```
POST /payment/webhook  (route tidak butuh auth, diverifikasi via signature key)
```
- Update `payment_status` dan `paid_at` pada tabel `Orders`
- Trigger pengiriman notifikasi email dan WhatsApp

---

### 8.7 Notifikasi ke Pelanggan

Dikirim otomatis setelah webhook Midtrans diterima dan `payment_status` menjadi `paid`.

**Email (jika `customer_email` diisi):**
- Subject: `Pesanan #ORD-A1-001 Anda telah dikonfirmasi!`
- Konten: kode pesanan, ringkasan item, total, estimasi waktu siap
- Template: Laravel Mailable dengan desain HTML inline, warna sesuai tema brown

**WhatsApp (jika `customer_phone` diisi):**
- Dikirim via Fonnte API atau Wablas (WhatsApp Gateway)
- Pesan teks singkat:
  ```
  Halo! Pesanan Anda di Meja A1 dengan kode #ORD-A1-001 
  telah berhasil dibayar. Total: Rp 85.000.
  Pesanan sedang dipersiapkan. Terima kasih!
  ```

**Implementasi Backend:**
```php
// App/Listeners/SendOrderNotification.php
// Dipanggil via Event setelah payment_status diupdate ke 'paid'

class SendOrderNotification
{
    public function handle(OrderPaid $event): void
    {
        $order = $event->order;

        if ($order->customer_email) {
            Mail::to($order->customer_email)
                ->send(new OrderConfirmationMail($order));
        }

        if ($order->customer_phone) {
            WhatsAppService::send(
                $order->customer_phone,
                $this->buildMessage($order)
            );
        }
    }
}
```

---

### 8.8 Halaman Konfirmasi Pesanan

**Route:** `/order/confirmation`  
**Inertia Page:** `Customer/Order/Confirmation.tsx`

**Deskripsi:**  
Halaman akhir setelah pesanan berhasil dibuat (baik via Midtrans maupun kasir).

**Elemen UI:**
- Ikon centang animasi (SVG checkmark, warna `brown-400`)
- Judul: *"Pesanan Berhasil!"*
- Kode pesanan dalam kotak highlight: `#ORD-A1-001`
- Status pembayaran:
  - Midtrans → *"Pembayaran dikonfirmasi"* (badge hijau)
  - Kasir → *"Menunggu pembayaran di kasir"* (badge kuning)
- Ringkasan item yang dipesan
- Total pembayaran
- Pesan: *"Notifikasi telah dikirimkan ke [email/WA] Anda"* (jika diisi)
- Tombol: **Pesan Lagi** → kembali ke halaman menu, session meja tetap aktif

---

### 8.9 Halaman Status Pembayaran

**Route:** `/payment/status`  
**Inertia Page:** `Customer/Payment/Status.tsx`

**Deskripsi:**  
Halaman fallback untuk mengecek status pembayaran secara manual (berguna jika pelanggan kehilangan koneksi saat di Snap).

**Elemen UI:**
- Input kode pesanan
- Tombol: **Cek Status**
- Tampilkan status terkini: `Menunggu Pembayaran`, `Lunas`, `Dibatalkan`

---

## 9. Penanganan Sesi & Edge Case

### 9.1 Sesi Pelanggan

- Nomor meja dan `table_id` disimpan di Laravel Session (server-side)
- Session berlaku selama browser terbuka atau hingga di-clear manual
- Jika pelanggan membuka `/menu` tanpa sesi meja aktif → redirect ke `/`

### 9.2 Edge Case

| Skenario | Penanganan |
|---|---|
| Produk habis saat checkout | Validasi server-side; tampilkan error item spesifik yang tidak tersedia |
| Pelanggan refresh halaman saat Snap terbuka | Snap token masih valid; pelanggan dapat membuka kembali via halaman status |
| Koneksi putus saat pembayaran | Midtrans mengirim webhook; status diupdate otomatis via backend |
| Nomor WA format salah | Auto-strip karakter non-angka; tambah prefix `62` jika diawali `0` |
| Pelanggan menutup browser sebelum bayar | Order tetap ada di DB dengan status `pending`; dapat di-expire via scheduled job |

---

## 10. API Routes (Relevan Pelanggan)

```
GET    /                          → TableEntry page
POST   /table/enter               → Validasi & simpan sesi meja
GET    /menu                      → Menu page (dengan props kategori & produk)
GET    /cart                      → Cart page
GET    /checkout                  → Checkout page
POST   /order                     → Buat order baru
GET    /order/confirmation        → Halaman konfirmasi
GET    /payment/status            → Cek status pembayaran manual
POST   /payment/webhook           → Webhook Midtrans (no auth, verified by signature)
```

---

## 11. Performa & UX

- **Mobile-first:** semua halaman dirancang untuk viewport 375px ke atas
- **Skeleton loader:** tampil saat data menu sedang di-fetch
- **Optimistic UI:** penambahan item ke cart langsung terlihat tanpa menunggu server
- **Image lazy loading:** gunakan `loading="lazy"` pada semua gambar produk
- **Offline fallback:** tampilkan pesan koneksi terputus jika fetch gagal
- **Aksesibilitas:** semua elemen interaktif memiliki label ARIA yang jelas

---

## 12. Kriteria Penerimaan (Acceptance Criteria)

### AC-01: Masuk via Nomor Meja
- Pelanggan dapat memasukkan nomor meja dan diarahkan ke halaman menu
- Nomor meja tidak valid menampilkan pesan error yang jelas

### AC-02: Tampilan Menu
- Semua kategori aktif tampil sebagai tab
- Produk tidak tersedia tidak dapat ditambahkan ke keranjang
- Foto produk tampil dengan benar di semua ukuran layar

### AC-03: Keranjang
- Item dapat ditambah, diubah quantity-nya, dan dihapus
- Total harga diperbarui secara real-time
- Catatan per item tersimpan dengan benar

### AC-04: Checkout & Order
- Order tersimpan di database dengan semua field yang benar
- `customer_email` dan `customer_phone` tersimpan jika diisi
- Nomor WA dikonversi ke format `628xxx` sebelum disimpan

### AC-05: Pembayaran Midtrans
- Midtrans Snap terbuka dengan benar menggunakan snap token
- Callback `onSuccess` meredirect ke halaman konfirmasi
- Webhook Midtrans mengupdate status order di database

### AC-06: Notifikasi
- Email terkirim ke `customer_email` setelah payment_status menjadi `paid`
- Pesan WA terkirim ke `customer_phone` setelah payment_status menjadi `paid`
- Jika field kosong, tidak ada error — notifikasi hanya tidak dikirim

### AC-07: Halaman Konfirmasi
- Menampilkan kode pesanan dan ringkasan dengan benar
- Status pembayaran ditampilkan sesuai metode yang dipilih

---

## 13. Out of Scope

Fitur-fitur berikut tidak termasuk dalam dokumen ini dan akan dibahas dalam PRD terpisah:

- Dashboard admin (manajemen menu, kategori, tabel)
- Dashboard kasir (update status pembayaran tunai)
- Dashboard dapur (update status persiapan pesanan)
- Fitur loyalitas / promo / voucher
- Riwayat pesanan pelanggan (tidak ada akun)
- Manajemen stok real-time