# Invoice Generator

Generator faktur berbasis Progressive Web App (PWA) yang berjalan offline penuh. Semua data disimpan secara lokal di browser tanpa server.

**Live:** [https://kikukeii.github.io/pwa-invoice-generator](https://kikukeii.github.io/pwa-invoice-generator)

## Fitur

- **Offline-First** - Bekerja sepenuhnya tanpa koneksi internet
- **PWA** - Install sebagai aplikasi desktop/mobile dari browser
- **Multi Transaction** - Buat, edit, hapus banyak invoice sekaligus
- **Logo Perusahaan** - Upload logo, otomatis convert ke Base64 & tersimpan
- **Export/Import** - Backup & restore data dalam format JSON
- **Auto Number** - Nomor invoice otomatis increment
- **PPN & Diskon** - Kalkulasi otomatis
- **Cetak Invoice** - Print langsung dari browser dalam format rapi
- **Responsive** - Tampil optimal di desktop maupun mobile

## Tech Stack

- HTML5, CSS3, Vanilla JavaScript
- Bootstrap 5.3 + Bootstrap Icons
- Service Worker (custom, network-first)
- localStorage sebagai database

## Cara Penggunaan

### 1. Isi Data Perusahaan

Klik bagian **Data Perusahaan** (accordion) untuk membuka form. Isi nama, alamat, telepon, email, dan upload logo. Data ini otomatis terisi di invoice berikutnya.

![Isi Data Perusahaan](img/1.png)

---

### 2. Isi Data Klien

Pada tab **Klien**, isi nama klien, alamat, telepon, dan email.

![Isi Data Klien](img/2.png)

---

### 3. Isi Data Invoice & Item

Tab **Invoice** untuk atur nomor invoice, tanggal, dan jatuh tempo. Tab **Item** untuk menambah layanan dengan deskripsi, qty, dan harga satuan. Subtotal dihitung otomatis.

![Isi Data Invoice & Item](img/3.png)

---

### 4.1 Daftar Invoice

Semua invoice tersimpan di panel kanan. Bisa **Edit**, **Cetak**, atau **Hapus** per invoice.

![Daftar Invoice](img/4.1.png)

### 4.2 Cetak Invoice

Klik tombol cetak untuk membuka preview invoice di tab baru, lalu cetak langsung dari browser.

![Cetak Invoice](img/4.2.png)

---

### 5.1 Install PWA dari Browser

Klik ikon **Install** di address bar untuk install sebagai aplikasi desktop.

![Install PWA](img/5.1.png)

### 5.2 Buka Invoice Generator di Desktop

Setelah install, aplikasi muncul di desktop dan bisa dibuka seperti aplikasi biasa.

![Buka di Desktop](img/5.2.png)

---

### 6. Full Page PWA

Tampilan penuh aplikasi dalam mode PWA - navbar, form tab, daftar invoice, dan action buttons.

![Full Page PWA](img/6.png)

---

### 7. Export & Import Data

- **Export** - Download semua data sebagai file JSON (backup)
- **Import** - Upload file JSON untuk restore data

![Export & Import](img/7.png)

---

## Struktur File

```
invoice-generator/
├── index.html       # Halaman utama
├── app.js           # Logic JavaScript
├── print.html       # Halaman cetak invoice
├── style.css        # Custom styling
├── manifest.json    # PWA manifest
├── sw.js            # Service Worker
├── img/             # Screenshot dokumentasi
└── README.md
```

## Data Storage

Semua data tersimpan di `localStorage` dengan key `data` dalam format JSON:

```json
{
  "transactions": [
    {
      "id": "unique-id",
      "company": {
        "name": "Nama Perusahaan",
        "address": "Alamat",
        "phone": "08xxx",
        "email": "email@perusahaan.com",
        "logo": "data:image/png;base64,..."
      },
      "client": {
        "name": "Nama Klien",
        "address": "Alamat Klien",
        "phone": "08xxx",
        "email": "klien@email.com"
      },
      "invoiceNumber": "INV-202608-001",
      "date": "2026-08-25",
      "dueDate": "2026-09-25",
      "items": [
        { "description": "Deskripsi", "qty": 1, "price": 500000 }
      ],
      "taxRate": 11,
      "discount": 0,
      "notes": "Catatan",
      "createdAt": "2026-08-25T10:00:00.000Z",
      "updatedAt": "2026-08-25T10:00:00.000Z"
    }
  ]
}
```

## Lisensi

All Rights Reserved. Dilarang menjual atau menyalahgunakan software ini untuk tujuan ilegal.

Diperbolehkan untuk: **Fork**, **Contribute**, dan **Pull Request**.
