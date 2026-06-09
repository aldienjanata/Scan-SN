# 📱 Scan SN WS Banyumas

> Sistem Management Serial Number Modem berbasis PWA Web App dengan Barcode Scanner, terhubung langsung ke Google Sheets.

## ✨ Fitur Utama

- 📷 **Barcode/QR Scanner** — Scan SN modem menggunakan kamera HP
- ✏️ **Input Manual** — Fallback jika scanner gagal
- 🔄 **Duplicate Detection** — SN unik, duplikat otomatis terdeteksi
- 📊 **Dashboard** — Statistik real-time dengan pie chart
- 📋 **Data Management** — CRUD dengan search, filter, pagination
- 📜 **History Log** — Timeline seluruh aktivitas
- 🔐 **Authentication** — Login dengan role Admin/User
- 🌗 **Dark/Light Mode** — Toggle tema
- 📲 **PWA Installable** — Install di HP seperti aplikasi native
- 📤 **Export CSV** — Download data ke CSV
- 🔔 **Notifikasi** — Toast modern untuk sukses/gagal

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16 + TypeScript + TailwindCSS v4 |
| Backend | Google Apps Script Web App |
| Database | Google Sheets |
| Scanner | html5-qrcode |
| Charts | Chart.js + react-chartjs-2 |
| PWA | @ducanh2912/next-pwa |
| Deploy | Vercel |

## 📁 Struktur Folder

```
scan-sn-ws-banyumas/
├── public/
│   ├── manifest.json
│   ├── offline.html
│   └── icons/
│       ├── icon-192x192.png
│       └── icon-512x512.png
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── providers.tsx
│   │   ├── globals.css
│   │   ├── login/page.tsx
│   │   ├── dashboard/page.tsx
│   │   ├── scan/page.tsx
│   │   ├── data/page.tsx
│   │   ├── history/page.tsx
│   │   └── settings/page.tsx
│   ├── components/
│   │   ├── layout/ (Sidebar, Header, MobileNav, AppLayout)
│   │   ├── scanner/ (BarcodeScanner)
│   │   ├── dashboard/ (StatsCards, PieChart, RecentActivity)
│   │   └── ui/ (Button, Card, Input, Modal, Badge, Toast, Spinner, Select)
│   ├── context/ (AuthContext, ThemeContext, ToastContext)
│   ├── services/ (api.ts)
│   ├── types/ (index.ts)
│   └── utils/ (constants.ts, helpers.ts)
├── google-apps-script/
│   └── Code.gs
├── next.config.ts
├── .env.example
└── README.md
```

## 🚀 Quick Start

### 1. Setup Google Sheets

1. Buka [Google Sheets](https://sheets.google.com)
2. Buat spreadsheet baru: **"Database Scan SN WS Banyumas"**
3. Copy **Spreadsheet ID** dari URL:
   ```
   https://docs.google.com/spreadsheets/d/SPREADSHEET_ID_DISINI/edit
   ```

### 2. Setup Google Apps Script

1. Di spreadsheet, buka **Extensions > Apps Script**
2. Hapus code default, paste isi file `google-apps-script/Code.gs`
3. Buka **Project Settings** (⚙️) > **Script Properties**
4. Tambahkan properties:

   | Property | Value |
   |----------|-------|
   | `SPREADSHEET_ID` | ID spreadsheet Anda |
   | `ADMIN_USERNAME` | admin |
   | `ADMIN_PASSWORD` | admin123 |
   | `USER_USERNAME` | user |
   | `USER_PASSWORD` | user123 |

5. Jalankan fungsi `initializeSheets()` sekali untuk membuat header
   - Klik dropdown function > pilih `initializeSheets` > Run ▶️
   - Grant permissions saat diminta
6. Deploy:
   - Klik **Deploy > New deployment**
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Klik **Deploy**
7. Copy **Web app URL**

### 3. Setup Frontend

```bash
# Clone / download project
cd scan-sn-ws-banyumas

# Install dependencies
npm install

# Copy environment
cp .env.example .env.local

# Edit .env.local — paste URL Google Apps Script
# NEXT_PUBLIC_GAS_URL=https://script.google.com/macros/s/xxxxx/exec

# Jalankan development server
npm run dev
```

Buka http://localhost:3000

### 4. Deploy ke Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variable di Vercel dashboard:
# NEXT_PUBLIC_GAS_URL = URL Apps Script Anda
```

Atau deploy via GitHub:
1. Push ke GitHub repository
2. Connect di [vercel.com](https://vercel.com)
3. Set environment variable
4. Deploy otomatis

## 🔐 Default Login

| Role | Username | Password |
|------|----------|----------|
| Admin | admin | admin123 |
| User | user | user123 |

**Admin** bisa: scan, update, delete, export CSV, lihat semua log
**User** bisa: scan dan update status saja

## 📊 Struktur Google Sheets

### Sheet: DATA_SN

| Kolom | Field | Deskripsi |
|-------|-------|-----------|
| A | SERIAL_NUMBER | SN modem (unik) |
| B | STATUS | Aman / Rusak / Dismantle |
| C | TANGGAL_INPUT | DD/MM/YYYY (tidak berubah) |
| D | JAM_INPUT | HH:mm:ss (tidak berubah) |
| E | TANGGAL_UPDATE | DD/MM/YYYY (update terakhir) |
| F | JAM_UPDATE | HH:mm:ss (update terakhir) |
| G | LAST_UPDATED_BY | User terakhir |
| H | NOTES | Catatan |

### Sheet: LOG_HISTORY

| Kolom | Field | Deskripsi |
|-------|-------|-----------|
| A | TIMESTAMP | DD/MM/YYYY HH:mm:ss |
| B | SERIAL_NUMBER | SN yang diubah |
| C | AKSI | INSERT / UPDATE / DELETE |
| D | STATUS_LAMA | Status sebelumnya |
| E | STATUS_BARU | Status baru |
| F | USER | Username pelaku |
| G | KETERANGAN | Deskripsi perubahan |

## 📱 PWA Installation

### Android
1. Buka app di Chrome
2. Tap menu (⋮) > "Add to Home Screen" / "Install App"
3. Tap "Install"

### iOS
1. Buka app di Safari
2. Tap Share (📤) > "Add to Home Screen"
3. Tap "Add"

## ⚠️ Troubleshooting

**Scanner tidak bisa akses kamera:**
- Pastikan HTTPS (atau localhost)
- Izinkan permission kamera di browser
- Coba gunakan input manual

**CORS Error:**
- Pastikan Apps Script di-deploy sebagai "Anyone"
- Pastikan URL benar di .env.local
- API menggunakan text/plain untuk bypass preflight

**Data tidak muncul:**
- Cek SPREADSHEET_ID di Script Properties
- Pastikan sheet bernama "DATA_SN" dan "LOG_HISTORY"
- Jalankan `initializeSheets()` jika belum

## 📄 License

MIT License — Free for personal and commercial use.
