require('dotenv').config();
const { describe, it, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/config/prisma');

describe('Movie Capstone API Integration Tests', () => {
  let adminToken = '';
  let userToken = '';
  let createdMovieId = null;
  let createdShowtimeId = null;
  const testUsername = `testuser_${Date.now()}`;

  after(async () => {
    if (createdShowtimeId) {
      await prisma.lichChieu.deleteMany({ where: { maLichChieu: createdShowtimeId } });
    }
    if (createdMovieId) {
      await prisma.phim.deleteMany({ where: { maPhim: createdMovieId } });
    }
    await prisma.nguoiDung.deleteMany({ where: { taiKhoan: testUsername } });
    await prisma.$disconnect();
  });

  it('GET / serves the Movie Capstone API landing page', async () => {
    const res = await request(app).get('/');
    assert.equal(res.status, 200);
    assert.match(res.text, /Movie Capstone API/);
  });

  it('GET /swagger/ serves Swagger UI', async () => {
    const res = await request(app).get('/swagger/');
    assert.equal(res.status, 200);
    assert.match(res.text, /Movie Capstone API - Swagger Docs/);
  });

  describe('QuanLyNguoiDung', () => {
    it('GET /api/QuanLyNguoiDung/LayDanhSachLoaiNguoiDung returns user types', async () => {
      const res = await request(app).get('/api/QuanLyNguoiDung/LayDanhSachLoaiNguoiDung');
      assert.equal(res.status, 200);
      assert.equal(res.body.content.length, 2);
    });

    it('POST /api/QuanLyNguoiDung/DangKy registers a new user', async () => {
      const res = await request(app).post('/api/QuanLyNguoiDung/DangKy').send({
        taiKhoan: testUsername,
        matKhau: '123456',
        email: `${testUsername}@example.com`,
        soDt: '0909999999',
        maNhom: 'GP01',
        hoTen: 'Test User',
      });
      assert.equal(res.status, 200);
      assert.equal(res.body.content.taiKhoan, testUsername);
      assert.equal(res.body.content.matKhau, undefined);
    });

    it('POST /api/QuanLyNguoiDung/DangNhap logs in admin and test user', async () => {
      const adminRes = await request(app).post('/api/QuanLyNguoiDung/DangNhap').send({
        taiKhoan: 'admin',
        matKhau: '123456',
      });
      assert.equal(adminRes.status, 200);
      assert.ok(adminRes.body.content.accessToken);
      adminToken = adminRes.body.content.accessToken;

      const userRes = await request(app).post('/api/QuanLyNguoiDung/DangNhap').send({
        taiKhoan: testUsername,
        matKhau: '123456',
      });
      assert.equal(userRes.status, 200);
      assert.ok(userRes.body.content.accessToken);
      userToken = userRes.body.content.accessToken;
    });

    it('GET /api/QuanLyNguoiDung/LayDanhSachNguoiDungPhanTrang returns paginated list', async () => {
      const res = await request(app).get(
        '/api/QuanLyNguoiDung/LayDanhSachNguoiDungPhanTrang?MaNhom=GP01&soTrang=1&soPhanTuTrenTrang=5'
      );
      assert.equal(res.status, 200);
      assert.equal(res.body.content.currentPage, 1);
      assert.ok(Array.isArray(res.body.content.items));
    });

    it('POST /api/QuanLyNguoiDung/ThongTinTaiKhoan requires auth and returns profile', async () => {
      const unauth = await request(app).post('/api/QuanLyNguoiDung/ThongTinTaiKhoan');
      assert.equal(unauth.status, 401);

      const res = await request(app)
        .post('/api/QuanLyNguoiDung/ThongTinTaiKhoan')
        .set('Authorization', `Bearer ${userToken}`);
      assert.equal(res.status, 200);
      assert.equal(res.body.content.taiKhoan, testUsername);
      assert.ok(Array.isArray(res.body.content.thongTinDatVe));
    });

    it('PUT /api/QuanLyNguoiDung/CapNhatThongTinNguoiDung updates user profile', async () => {
      const res = await request(app)
        .put('/api/QuanLyNguoiDung/CapNhatThongTinNguoiDung')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          taiKhoan: testUsername,
          hoTen: 'Test User Updated',
          soDt: '0911111111',
        });
      assert.equal(res.status, 200);
      assert.equal(res.body.content.hoTen, 'Test User Updated');
    });
  });

  describe('QuanLyPhim', () => {
    it('GET /api/QuanLyPhim/LayDanhSachBanner returns banners', async () => {
      const res = await request(app).get('/api/QuanLyPhim/LayDanhSachBanner');
      assert.equal(res.status, 200);
      assert.ok(res.body.content.length >= 1);
    });

    it('GET /api/QuanLyPhim/LayDanhSachPhim returns movies', async () => {
      const res = await request(app).get('/api/QuanLyPhim/LayDanhSachPhim?maNhom=GP01');
      assert.equal(res.status, 200);
      assert.ok(res.body.content.length >= 1);
    });

    it('POST /api/QuanLyPhim/ThemPhimUploadHinh creates a movie', async () => {
      const res = await request(app)
        .post('/api/QuanLyPhim/ThemPhimUploadHinh')
        .field('tenPhim', 'Phim Test Tự Động')
        .field('trailer', 'https://youtube.com/watch?v=test')
        .field('moTa', 'Mô tả phim test')
        .field('ngayKhoiChieu', '25/12/2026')
        .field('dangChieu', 'true')
        .field('sapChieu', 'false')
        .field('hot', 'true')
        .field('danhGia', '10')
        .field('maNhom', 'GP01');
      assert.equal(res.status, 200);
      assert.equal(res.body.content.tenPhim, 'Phim Test Tự Động');
      createdMovieId = res.body.content.maPhim;
    });

    it('GET /api/QuanLyPhim/LayThongTinPhim returns movie detail', async () => {
      const res = await request(app).get(`/api/QuanLyPhim/LayThongTinPhim?MaPhim=${createdMovieId}`);
      assert.equal(res.status, 200);
      assert.equal(res.body.content.maPhim, createdMovieId);
    });
  });

  describe('QuanLyRap', () => {
    it('GET /api/QuanLyRap/LayThongTinHeThongRap returns cinema systems', async () => {
      const res = await request(app).get('/api/QuanLyRap/LayThongTinHeThongRap');
      assert.equal(res.status, 200);
      assert.ok(res.body.content.length >= 3);
    });

    it('GET /api/QuanLyRap/LayThongTinCumRapTheoHeThong returns clusters', async () => {
      const res = await request(app).get(
        '/api/QuanLyRap/LayThongTinCumRapTheoHeThong?maHeThongRap=BHDStar'
      );
      assert.equal(res.status, 200);
      assert.ok(res.body.content.length >= 1);
      assert.ok(Array.isArray(res.body.content[0].danhSachRap));
    });

    it('GET /api/QuanLyRap/LayThongTinLichChieuHeThongRap returns cinema showtimes', async () => {
      const res = await request(app).get(
        '/api/QuanLyRap/LayThongTinLichChieuHeThongRap?maHeThongRap=BHDStar&maNhom=GP01'
      );
      assert.equal(res.status, 200);
      assert.equal(res.body.content[0].maHeThongRap, 'BHDStar');
    });
  });

  describe('QuanLyDatVe', () => {
    it('POST /api/QuanLyDatVe/TaoLichChieu creates showtime for admin', async () => {
      const clustersRes = await request(app).get(
        '/api/QuanLyRap/LayThongTinCumRapTheoHeThong?maHeThongRap=BHDStar'
      );
      const maRap = clustersRes.body.content[0].danhSachRap[0].maRap;

      const res = await request(app)
        .post('/api/QuanLyDatVe/TaoLichChieu')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          maPhim: createdMovieId,
          ngayChieuGioChieu: '30/12/2026 19:30:00',
          maRap: String(maRap),
          giaVe: 85000,
        });
      assert.equal(res.status, 200);
      createdShowtimeId = res.body.content.maLichChieu;
    });

    it('GET /api/QuanLyDatVe/LayDanhSachPhongVe & POST /api/QuanLyDatVe/DatVe book seat', async () => {
      const roomRes = await request(app).get(
        `/api/QuanLyDatVe/LayDanhSachPhongVe?MaLichChieu=${createdShowtimeId}`
      );
      assert.equal(roomRes.status, 200);
      assert.ok(roomRes.body.content.danhSachGhe.length > 0);

      const firstSeat = roomRes.body.content.danhSachGhe[0];
      const bookRes = await request(app)
        .post('/api/QuanLyDatVe/DatVe')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          maLichChieu: createdShowtimeId,
          danhSachVe: [{ maGhe: firstSeat.maGhe, giaVe: firstSeat.giaVe }],
        });
      assert.equal(bookRes.status, 200);

      const dupRes = await request(app)
        .post('/api/QuanLyDatVe/DatVe')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          maLichChieu: createdShowtimeId,
          danhSachVe: [{ maGhe: firstSeat.maGhe, giaVe: firstSeat.giaVe }],
        });
      assert.equal(dupRes.status, 400);
    });

    it('DELETE /api/QuanLyPhim/XoaPhim & DELETE /api/QuanLyNguoiDung/XoaNguoiDung work for admin', async () => {
      const delMovie = await request(app)
        .delete(`/api/QuanLyPhim/XoaPhim?MaPhim=${createdMovieId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      assert.equal(delMovie.status, 200);
      createdMovieId = null;
      createdShowtimeId = null;

      const delUser = await request(app)
        .delete(`/api/QuanLyNguoiDung/XoaNguoiDung?TaiKhoan=${testUsername}`)
        .set('Authorization', `Bearer ${adminToken}`);
      assert.equal(delUser.status, 200);
    });
  });
});
