const phimService = require('../services/quanLyPhimService');
const { sendSuccess } = require('../utils/responseHelper');

const layDanhSachBanner = async (_req, res, next) => {
  try {
    const data = await phimService.getBanners();
    return sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

const layDanhSachPhim = async (req, res, next) => {
  try {
    const data = await phimService.getMovies({
      maNhom: req.query.maNhom,
      tenPhim: req.query.tenPhim,
    });
    return sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

const layDanhSachPhimPhanTrang = async (req, res, next) => {
  try {
    const data = await phimService.getMoviesPaginated(req.query);
    return sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

const layDanhSachPhimTheoNgay = async (req, res, next) => {
  try {
    const data = await phimService.getMoviesPaginated(req.query);
    return sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

const layThongTinPhim = async (req, res, next) => {
  try {
    const maPhim = req.query.MaPhim || req.query.maPhim;
    const data = await phimService.getMovieById(maPhim);
    return sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

const themPhimUploadHinh = async (req, res, next) => {
  try {
    const file = req.file || (req.files && req.files[0]);
    const data = await phimService.createMovie(req.body, file, req);
    return sendSuccess(res, data, 'Thêm phim thành công!');
  } catch (error) {
    next(error);
  }
};

const capNhatPhimUpload = async (req, res, next) => {
  try {
    const file = req.file || (req.files && req.files[0]);
    const data = await phimService.updateMovie(req.body, file, req);
    return sendSuccess(res, data, 'Cập nhật phim thành công!');
  } catch (error) {
    next(error);
  }
};

const uploadHinhAnhPhim = async (req, res, next) => {
  try {
    const file = req.file || (req.files && req.files[0]);
    const data = await phimService.uploadMovieImage(req.query, file, req);
    return sendSuccess(res, data, 'Upload hình ảnh thành công!');
  } catch (error) {
    next(error);
  }
};

const xoaPhim = async (req, res, next) => {
  try {
    const maPhim = req.query.MaPhim || req.query.maPhim;
    const data = await phimService.deleteMovie(maPhim);
    return sendSuccess(res, data, 'Xóa thành công!');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  layDanhSachBanner,
  layDanhSachPhim,
  layDanhSachPhimPhanTrang,
  layDanhSachPhimTheoNgay,
  layThongTinPhim,
  themPhimUploadHinh,
  capNhatPhimUpload,
  uploadHinhAnhPhim,
  xoaPhim,
};
