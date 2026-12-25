const express = require('express');
const quanLyNguoiDungRoutes = require('./quanLyNguoiDungRoutes');
const quanLyPhimRoutes = require('./quanLyPhimRoutes');
const quanLyRapRoutes = require('./quanLyRapRoutes');
const quanLyDatVeRoutes = require('./quanLyDatVeRoutes');

const router = express.Router();

router.use('/QuanLyNguoiDung', quanLyNguoiDungRoutes);
router.use('/QuanLyPhim', quanLyPhimRoutes);
router.use('/QuanLyRap', quanLyRapRoutes);
router.use('/QuanLyDatVe', quanLyDatVeRoutes);

module.exports = router;
