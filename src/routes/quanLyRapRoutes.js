const express = require('express');
const controller = require('../controllers/quanLyRapController');

const router = express.Router();

router.get('/LayThongTinHeThongRap', controller.layThongTinHeThongRap);
router.get('/LayThongTinCumRapTheoHeThong', controller.layThongTinCumRapTheoHeThong);
router.get('/LayThongTinLichChieuHeThongRap', controller.layThongTinLichChieuHeThongRap);
router.get('/LayThongTinLichChieuPhim', controller.layThongTinLichChieuPhim);

module.exports = router;
