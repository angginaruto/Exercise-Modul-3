# Library Management API 📚

REST API untuk manajemen perpustakaan menggunakan **Express.js + TypeScript + PostgreSQL**.

---

## ⚙️ Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Siapkan database PostgreSQL
```bash
# Buat database
createdb library_db

# Jalankan migration (buat tabel + seed data)
psql -U postgres -d library_db -f migration.sql
```

### 3. Konfigurasi environment
```bash
cp .env.example .env
# Edit .env sesuai konfigurasi PostgreSQL kamu
```

### 4. Jalankan server
```bash
# Development (auto-reload)
npm run dev

# Production
npm run build
npm start
```

---

## 📡 API Endpoints

### Authors

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/authors` | Ambil semua author |
| GET | `/authors/:id` | Ambil author by ID |
| POST | `/authors` | Buat author baru |
| PATCH | `/authors/:id` | Update author |
| DELETE | `/authors/:id` | Hapus author |
| GET | `/authors/book-count` | Author + jumlah buku |

#### Contoh POST /authors
```json
{
  "name": "Andrea Hirata",
  "email": "andrea@example.com",
  "birth_date": "1967-10-24"
}
```

---

### Books

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/books` | Ambil semua buku |
| GET | `/books?search=laskar` | Cari buku by judul |
| GET | `/books?genre=Drama` | Filter by genre |
| GET | `/books/:id` | Ambil buku by ID |
| POST | `/books` | Buat buku baru |
| PATCH | `/books/:id` | Update buku |
| DELETE | `/books/:id` | Hapus buku |

#### Contoh POST /books
```json
{
  "title": "Laskar Pelangi",
  "genre": "Drama",
  "price": 90000,
  "published_date": "2005-01-01",
  "author_id": 1
}
```

---

### Additional Endpoints

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/books-with-authors` | Buku beserta nama author |
| GET | `/authors/book-count` | Author + total buku |
| GET | `/books/average-price` | Rata-rata harga per genre |
| GET | `/books/most-expensive` | Buku termahal per author |
| GET | `/books/ranking` | Ranking harga buku |

---

## 🗂 Struktur Project

```
library-api/
├── src/
│   ├── config/
│   │   └── db.ts              # PostgreSQL pool
│   ├── controllers/
│   │   ├── authorController.ts
│   │   └── bookController.ts
│   ├── routes/
│   │   ├── authorRoutes.ts
│   │   └── bookRoutes.ts
│   └── index.ts               # Entry point
├── migration.sql              # SQL untuk buat tabel
├── .env.example
├── package.json
└── tsconfig.json
```
