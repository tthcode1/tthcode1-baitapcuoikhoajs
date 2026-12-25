const express = require('express');
const controller = require('../controllers/quanLyNguoiDungController');
const { authenticate, requireAdmin } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/LayDanhSachLoaiNguoiDung', controller.layDanhSachLoaiNguoiDung);
router.post('/DangNhap', controller.dangNhap);
router.post('/DangKy', controller.dangKy);
router.get('/LayDanhSachNguoiDung', controller.layDanhSachNguoiDung);
router.get('/LayDanhSachNguoiDungPhanTrang', controller.layDanhSachNguoiDungPhanTrang);
router.get('/TimKiemNguoiDung', controller.layDanhSachNguoiDung);
router.get('/TimKiemNguoiDungPhanTrang', controller.layDanhSachNguoiDungPhanTrang);
router.post('/ThongTinTaiKhoan', authenticate, controller.thongTinTaiKhoan);
router.post('/LayThongTinNguoiDung', authenticate, controller.layThongTinNguoiDung);
router.post('/ThemNguoiDung', authenticate, requireAdmin, controller.themNguoiDung);
router.put('/CapNhatThongTinNguoiDung', authenticate, controller.capNhatThongTinNguoiDung);
router.post('/CapNhatThongTinNguoiDung', authenticate, controller.capNhatThongTinNguoiDung);
router.delete('/XoaNguoiDung', authenticate, requireAdmin, controller.xoaNguoiDung);

module.exports = router;
