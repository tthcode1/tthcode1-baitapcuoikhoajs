const nguoiDungService = require('../services/quanLyNguoiDungService');
const { sendSuccess } = require('../utils/responseHelper');

const layDanhSachLoaiNguoiDung = (_req, res) => {
  const data = nguoiDungService.getUserTypes();
  return sendSuccess(res, data);
};

const dangNhap = async (req, res, next) => {
  try {
    const data = await nguoiDungService.login(req.body);
    return sendSuccess(res, data, 'Đăng nhập thành công!');
  } catch (error) {
    next(error);
  }
};

const dangKy = async (req, res, next) => {
  try {
    const data = await nguoiDungService.register(req.body);
    return sendSuccess(res, data, 'Đăng ký thành công!', 200);
  } catch (error) {
    next(error);
  }
};

const layDanhSachNguoiDung = async (req, res, next) => {
  try {
    const maNhom = req.query.MaNhom || req.query.maNhom;
    const tuKhoa = req.query.tuKhoa || req.query.tukhoa;
    const data = await nguoiDungService.getUsers({ maNhom, tuKhoa });
    return sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

const layDanhSachNguoiDungPhanTrang = async (req, res, next) => {
  try {
    const maNhom = req.query.MaNhom || req.query.maNhom;
    const tuKhoa = req.query.tuKhoa || req.query.tukhoa;
    const { soTrang, soPhanTuTrenTrang } = req.query;
    const data = await nguoiDungService.getUsersPaginated({
      maNhom,
      tuKhoa,
      soTrang,
      soPhanTuTrenTrang,
    });
    return sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

const thongTinTaiKhoan = async (req, res, next) => {
  try {
    const data = await nguoiDungService.getUserDetailWithBookings(req.user.taiKhoan);
    return sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

const layThongTinNguoiDung = async (req, res, next) => {
  try {
    const taiKhoan = req.query.taiKhoan || req.query.TaiKhoan || req.user.taiKhoan;
    const data = await nguoiDungService.getUserDetailWithBookings(taiKhoan);
    return sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

const themNguoiDung = async (req, res, next) => {
  try {
    const data = await nguoiDungService.createUserByAdmin(req.body);
    return sendSuccess(res, data, 'Thêm người dùng thành công!');
  } catch (error) {
    next(error);
  }
};

const capNhatThongTinNguoiDung = async (req, res, next) => {
  try {
    const data = await nguoiDungService.updateUser(req.body, req.user);
    return sendSuccess(res, data, 'Cập nhật thông tin thành công!');
  } catch (error) {
    next(error);
  }
};

const xoaNguoiDung = async (req, res, next) => {
  try {
    const taiKhoan = req.query.TaiKhoan || req.query.taiKhoan;
    const data = await nguoiDungService.deleteUser(taiKhoan);
    return sendSuccess(res, data, 'Xóa thành công!');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  layDanhSachLoaiNguoiDung,
  dangNhap,
  dangKy,
  layDanhSachNguoiDung,
  layDanhSachNguoiDungPhanTrang,
  thongTinTaiKhoan,
  layThongTinNguoiDung,
  themNguoiDung,
  capNhatThongTinNguoiDung,
  xoaNguoiDung,
};
