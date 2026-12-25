const rapService = require('../services/quanLyRapService');
const { sendSuccess } = require('../utils/responseHelper');

const layThongTinHeThongRap = async (req, res, next) => {
  try {
    const data = await rapService.getCinemaSystems(req.query.maHeThongRap);
    return sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

const layThongTinCumRapTheoHeThong = async (req, res, next) => {
  try {
    const data = await rapService.getCinemaClustersBySystem(req.query.maHeThongRap);
    return sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

const layThongTinLichChieuHeThongRap = async (req, res, next) => {
  try {
    const data = await rapService.getShowtimesByCinemaSystem({
      maHeThongRap: req.query.maHeThongRap,
      maNhom: req.query.maNhom || 'GP01',
    });
    return sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

const layThongTinLichChieuPhim = async (req, res, next) => {
  try {
    const maPhim = req.query.MaPhim || req.query.maPhim;
    const data = await rapService.getShowtimesByMovie(maPhim);
    return sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  layThongTinHeThongRap,
  layThongTinCumRapTheoHeThong,
  layThongTinLichChieuHeThongRap,
  layThongTinLichChieuPhim,
};
