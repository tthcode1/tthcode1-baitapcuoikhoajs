const express = require('express');
const controller = require('../controllers/quanLyDatVeController');
const { authenticate, requireAdmin } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/LayDanhSachPhongVe', controller.layDanhSachPhongVe);
router.post('/DatVe', authenticate, controller.datVe);
router.post('/TaoLichChieu', authenticate, requireAdmin, controller.taoLichChieu);

module.exports = router;
