# Node.js Capstone Project - Movie Booking API

Backend API đặt vé xem phim xây dựng theo chuẩn đặc tả Swagger của Cybersoft (`QuanLyNguoiDung`, `QuanLyPhim`, `QuanLyRap`, `QuanLyDatVe`), không yêu cầu `TokenCybersoft`.

## Công nghệ sử dụng

- **Runtime**: Node.js (v22+)
- **Framework**: Express.js
- **ORM & Database**: Prisma ORM + SQLite (`prisma/dev.db`)
- **Authentication**: JWT (`jsonwebtoken`) + `bcryptjs`
- **Upload**: `multer`
- **API Docs**: Swagger UI (`/swagger`) + Postman Collection (`postman_collection.json`)

## Cấu trúc thư mục

```text
├── prisma/
│   ├── schema.prisma
│   └── seed.js
├── public/images/
├── src/
│   ├── config/          # Prisma client & Swagger JSON
│   ├── controllers/     # HTTP request/response handlers
│   ├── middlewares/     # Auth, Error handling, Multer upload
│   ├── routes/          # Express route definitions
│   ├── services/        # Business logic & Prisma queries
│   ├── utils/           # Helpers (response, slug, pagination)
│   ├── app.js
│   └── server.js
├── tests/
│   └── api.test.js      # Automated integration tests
├── postman_collection.json
└── package.json
```

## Cài đặt và chạy

```bash
npm install
npx prisma generate
npx prisma db push
npm run prisma:seed
npm run dev
```

- Server: `http://localhost:8080`
- Swagger UI: `http://localhost:8080/swagger`
- Tài khoản mẫu:
  - Admin (`QuanTri`): `admin` / `123456`
  - Khách hàng (`KhachHang`): `khachhang01` / `123456`

## Chạy kiểm thử

```bash
npm test
```
