# Pertemuan 7 — OrdersAPI (Pyramid REST API + PostgreSQL + Bonus Frontend React)

## Identitas Praktikan

| Keterangan    | Isi                                                      |
| ------------- | -------------------------------------------------------- |
| Nama Lengkap  | Stevan Immanuel Simbolon                                 |
| NIM           | 124140130                                                |
| Program Studi | Teknik Informatika - Institut Teknologi Sumatera (ITERA) |
| Mata Kuliah   | Pengembangan Aplikasi Web                                |

---

## Deskripsi Aplikasi & Relasi Model

**OrdersAPI** adalah aplikasi backend RESTful API berbasis **Pyramid Framework**, **SQLAlchemy ORM**, **Marshmallow**, **Alembic**, dan **PostgreSQL**, yang dilengkapi bonus antarmuka web **React (Vite + Tailwind CSS)**.

### Relasi One-to-Many (`User` -> `Order`)
Aplikasi mengelola dua entitas utama yang saling berelasi **One-to-Many**:
- **Model `User` (`users`)**: Menyimpan data pengguna (`id`, `name`, `email`, `birth_date`, `is_active`, `created_at`, `updated_at`). Satu pengguna dapat memiliki banyak pesanan (`orders = relationship('Order', back_populates='user', cascade='all, delete-orphan')`).
- **Model `Order` (`orders`)**: Menyimpan data pesanan (`id`, `order_code`, `item_name`, `total_price`, `status`, `is_active`, `user_id`, `created_at`, `updated_at`). Setiap pesanan terhubung ke satu pengguna melalui foreign key `user_id -> users.id` (`user = relationship('User', back_populates='orders')`).
- Penghapusan data pada kedua entitas menerapkan **soft delete** (`is_active = False`) sehingga riwayat data tetap terjaga di basis data.

---

## Struktur Direktori Proyek

```text
StevanImmanuelSimbolon_124140130_pertemuan7/
├── .gitignore
├── README.md
├── orders_api/                    # Backend Pyramid REST API
│   ├── .env
│   ├── development.ini
│   ├── testing.ini
│   ├── pyproject.toml
│   ├── orders_api/
│   │   ├── __init__.py
│   │   ├── routes.py
│   │   ├── alembic/
│   │   │   ├── env.py
│   │   │   └── versions/
│   │   ├── models/                # meta.py, base.py, user.py, order.py
│   │   ├── schemas/               # Validasi & serialisasi Marshmallow
│   │   ├── services/              # Logika bisnis & query ORM
│   │   ├── scripts/               # initialize_db.py (seeding tokoh Romawi)
│   │   └── views/                 # default.py, cors.py, user.py, order.py
│   └── tests/
│       ├── conftest.py
│       └── test_endpoints.py
└── orders-frontend/               # Bonus Frontend React (Vite + Tailwind CSS)
    ├── vite.config.js
    └── src/
        ├── api/                   # userApi.js, orderApi.js
        ├── components/            # user/ & order/
        ├── pages/                 # Halaman List, Detail, dan Form CRUD
        ├── App.jsx
        └── index.css
```

---

## Daftar Endpoint REST API

Base URL: `http://localhost:6543`

### A. Health Check & CORS
| Method  | Endpoint      | Deskripsi                             | Status HTTP |
| ------- | ------------- | ------------------------------------- | ----------- |
| GET     | `/`           | Health check status layanan OrdersAPI | `200 OK`    |
| OPTIONS | `/{path:.*}`  | Preflight CORS untuk permintaan web   | `200 OK`    |

### B. Endpoint Users (`/api/v1/users`)
| Method | Endpoint                   | Deskripsi                                            | Status HTTP             |
| ------ | -------------------------- | ---------------------------------------------------- | ----------------------- |
| GET    | `/api/v1/users`            | Mengambil semua user aktif                           | `200 OK`                |
| POST   | `/api/v1/users`            | Menambahkan user baru (validasi Marshmallow & email) | `201 Created` / `400`   |
| GET    | `/api/v1/users/{id}`       | Mengambil detail satu user berdasarkan ID            | `200 OK` / `404`        |
| PUT    | `/api/v1/users/{id}`       | Memperbarui data user secara parsial                 | `200 OK` / `400` / `404`|
| DELETE | `/api/v1/users/{id}`       | Menghapus user secara soft delete (`is_active=False`)| `204 No Content` / `404`|
| GET    | `/api/v1/users/{id}/orders`| Mengambil semua order aktif milik user tertentu      | `200 OK` / `404`        |

### C. Endpoint Orders (`/api/v1/orders`)
| Method | Endpoint              | Deskripsi                                                  | Status HTTP             |
| ------ | --------------------- | ---------------------------------------------------------- | ----------------------- |
| GET    | `/api/v1/orders`      | Mengambil semua order aktif (termasuk nested info `user`)  | `200 OK`                |
| POST   | `/api/v1/orders`      | Menambahkan order baru (cek `user_id` aktif & kode unik)   | `201 Created` / `400` / `404` |
| GET    | `/api/v1/orders/{id}` | Mengambil detail satu order berdasarkan ID                 | `200 OK` / `404`        |
| PUT    | `/api/v1/orders/{id}` | Memperbarui `item_name`, `total_price`, `status`, `is_active` | `200 OK` / `400` / `404`|
| DELETE | `/api/v1/orders/{id}` | Menghapus order secara soft delete (`is_active=False`)     | `204 No Content` / `404`|

---

## Panduan Instalasi & Menjalankan Backend (`orders_api`)

### 1. Buat & Aktifkan Virtual Environment (Windows PowerShell)
```powershell
cd StevanImmanuelSimbolon_124140130_pertemuan7
python -m venv venv
.\venv\Scripts\Activate.ps1
```

### 2. Instal Dependensi Backend
```powershell
cd orders_api
pip install -e ".[testing]"
pip install "sqlalchemy>=2.0.31" "psycopg2-binary>=2.9.10" python-dotenv "marshmallow>=3.19.0,<4.0.0"
```

### 3. Buat Database PostgreSQL & Konfigurasi `.env`
Buat database `orders_api_db` melalui `psql`:
```sql
CREATE DATABASE orders_api_db;
```
Buat atau sesuaikan file `.env` di dalam folder `orders_api/` (sejajar `development.ini`):
```env
DB_USER=postgres
DB_PASSWORD=postgres
DB_HOST=localhost
DB_PORT=5432
DB_NAME=orders_api_db
APP_SECRET=supersecretkey
DEBUG=true
```
*(Sesuaikan `DB_PASSWORD` dengan kata sandi PostgreSQL lokal Anda).*

### 4. Migrasi Database (Alembic) & Seeding Data Tokoh Romawi
```powershell
alembic -c development.ini revision --autogenerate -m "Create users and orders tables"
alembic -c development.ini upgrade head
python -m orders_api.scripts.initialize_db
```
Script seeding akan memasukkan 3 data awal tokoh Romawi secara idempoten:
1. **Marcus Aurelius** (`marcus.aurelius@roma.example`) — Order `ORD-ROM-001` (*Gulungan Naskah Meditations*, Rp 150.000, `completed`)
2. **Publius Aelius Hadrianus** (`hadrianus@roma.example`) — Order `ORD-ROM-002` (*Jubah Senator Ungu*, Rp 450.000, `paid`)
3. **Flavius Constantinus** (`constantinus@roma.example`) — Order `ORD-ROM-003` (*Perisai Scutum Legiun*, Rp 320.000, `pending`)

### 5. Menjalankan Server Development Backend
```powershell
pserve development.ini --reload
```
Server berjalan pada `http://localhost:6543`.

### 6. Menjalankan Unit Test (`pytest`)
Unit test menggunakan SQLite in-memory (`sqlite:///:memory:`) sehingga tidak memengaruhi database PostgreSQL utama:
```powershell
pytest tests/test_endpoints.py -v
```

---

## Panduan Menjalankan Bonus Frontend React (`orders-frontend`)

Pastikan server backend (`pserve development.ini --reload`) sudah berjalan di `http://localhost:6543`, lalu buka terminal baru:

```powershell
cd StevanImmanuelSimbolon_124140130_pertemuan7\orders-frontend
npm install
npm run dev
```

Buka browser dan akses **`http://localhost:5173`** untuk mencoba seluruh fitur CRUD **Users** (`/users`) dan **Orders** (`/orders`).
