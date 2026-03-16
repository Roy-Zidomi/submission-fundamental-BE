# OpenJob Backend API

RESTful API untuk aplikasi internal rekrutmen, dibangun dengan Express.js + PostgreSQL.

## Fitur Utama

- PostgreSQL sebagai database utama.
- Migration schema menggunakan `node-pg-migrate`.
- Validasi request menggunakan `Joi` + middleware validasi.
- Autentikasi & otorisasi JWT (`access token` + `refresh token`).
- Access token berlaku `3 jam`.
- Refresh token ditandatangani JWT dan disimpan di tabel `authentications`.
- Upload dokumen (`multipart/form-data`) via `multer` dengan field `document`.
- Endpoint public/protected lengkap sesuai spesifikasi.
- Query pencarian pada `GET /jobs`:
  - `?title=...`
  - `?company-name=...`
- ERD terlampir: `ERD-OpenJob-versi-1.png`.

## Struktur Project

```txt
.
├── migrations/
├── src/
│   ├── app.js
│   ├── server.js
│   ├── config/
│   ├── controllers/
│   ├── db/
│   ├── middlewares/
│   ├── routes/
│   └── utils/
├── uploads/
├── .env.example
└── ERD-OpenJob-versi-1.png
```

## Environment Variables

Salin `.env.example` menjadi `.env`, lalu isi:

```env
HOST=localhost
PORT=5000

PGUSER=postgres
PGPASSWORD=postgres
PGDATABASE=openjob
PGHOST=localhost
PGPORT=5432

ACCESS_TOKEN_KEY=your_access_token_secret
REFRESH_TOKEN_KEY=your_refresh_token_secret
```

## Menjalankan Project

```bash
npm install
npm run migrate:up
npm run start:dev
```

## Scripts

- `npm run start` : jalankan HTTP server
- `npm run start:dev` : jalankan HTTP server mode development
- `npm run migrate:up` : jalankan migration
- `npm run migrate:down` : rollback migration

## Daftar Endpoint

### Public

- `POST /users`
- `GET /users/:id`
- `GET /companies`
- `GET /companies/:id`
- `GET /categories`
- `GET /categories/:id`
- `GET /jobs`
- `GET /jobs/:id`
- `GET /jobs/company/:companyId`
- `GET /jobs/category/:categoryId`
- `POST /authentications`
- `PUT /authentications`
- `GET /documents`
- `GET /documents/:id`

### Protected (Bearer Token)

- `GET /profile`
- `GET /profile/applications`
- `GET /profile/bookmarks`
- `POST /companies`
- `PUT /companies/:id`
- `DELETE /companies/:id`
- `POST /categories`
- `PUT /categories/:id`
- `DELETE /categories/:id`
- `POST /jobs`
- `PUT /jobs/:id`
- `DELETE /jobs/:id`
- `POST /applications`
- `GET /applications`
- `GET /applications/:id`
- `GET /applications/user/:userId`
- `GET /applications/job/:jobId`
- `PUT /applications/:id`
- `DELETE /applications/:id`
- `POST /jobs/:jobId/bookmark`
- `GET /jobs/:jobId/bookmark/:id`
- `DELETE /jobs/:jobId/bookmark`
- `GET /bookmarks`
- `POST /documents` (`multipart/form-data`, field: `document`)
- `DELETE /documents/:id`
- `DELETE /authentications`
