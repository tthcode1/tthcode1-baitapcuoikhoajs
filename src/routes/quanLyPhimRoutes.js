const express = require('express');
const controller = require('../controllers/quanLyPhimController');
const { authenticate, requireAdmin } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

const router = express.Router();

router.get('/LayDanhSachBanner', controller.layDanhSachBanner);
router.get('/LayDanhSachPhim', controller.layDanhSachPhim);
router.get('/LayDanhSachPhimPhanTrang', controller.layDanhSachPhimPhanTrang);
router.get('/LayDanhSachPhimTheoNgay', controller.layDanhSachPhimTheoNgay);
router.get('/LayThongTinPhim', controller.layThongTinPhim);
router.post('/ThemPhimUploadHinh', upload.any(), controller.themPhimUploadHinh);
router.post('/CapNhatPhimUpload', authenticate, requireAdmin, upload.any(), controller.capNhatPhimUpload);
router.post('/', upload.any(), controller.uploadHinhAnhPhim);
router.delete('/XP', authenticate, requireAdmin, controller.xoaPhim);
router.delete('/XoaPhim', authenticate, requireAdmin, controller.xoaPhim);

module.exports = router;
