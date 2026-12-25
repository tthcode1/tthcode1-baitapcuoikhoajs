const datVeService = require('../services/quanLyDatVeService');
const { sendSuccess } = require('../utils/responseHelper');

const layDanhSachPhongVe = async (req, res, next) => {
  try {
    const maLichChieu = req.query.MaLichChieu || req.query.maLichChieu;
    const data = await datVeService.getTicketRoomList(maLichChieu);
    return sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

const datVe = async (req, res, next) => {
  try {
    const data = await datVeService.bookTickets(req.body, req.user.taiKhoan);
    return sendSuccess(res, data, 'Đặt vé thành công!');
  } catch (error) {
    next(error);
  }
};

const taoLichChieu = async (req, res, next) => {
  try {
    const data = await datVeService.createShowtime(req.body);
    return sendSuccess(res, data, 'Tạo lịch chiếu thành công!');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  layDanhSachPhongVe,
  datVe,
  taoLichChieu,
};
