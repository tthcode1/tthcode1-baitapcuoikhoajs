const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');
const { AppError } = require('../utils/responseHelper');
const { parsePagination, buildPaginatedResult } = require('../utils/paginationHelper');

const USER_SELECT = {
  taiKhoan: true,
  hoTen: true,
  email: true,
  soDt: true,
  maNhom: true,
  maLoaiNguoiDung: true,
};

const USER_TYPES = [
  { maLoaiNguoiDung: 'KhachHang', tenLoai: 'Khách hàng' },
  { maLoaiNguoiDung: 'QuanTri', tenLoai: 'Quản trị' },
];

const buildUserFilter = ({ maNhom, tuKhoa }) => {
  const where = {};
  if (maNhom) {
    where.maNhom = maNhom;
  }
  if (tuKhoa) {
    where.OR = [
      { taiKhoan: { contains: tuKhoa } },
      { hoTen: { contains: tuKhoa } },
      { email: { contains: tuKhoa } },
    ];
  }
  return where;
};

const getUserTypes = () => USER_TYPES;

const login = async ({ taiKhoan, matKhau }) => {
  if (!taiKhoan || !matKhau) {
    throw new AppError('Vui lòng nhập đầy đủ tài khoản và mật khẩu!', 400);
  }

  const user = await prisma.nguoiDung.findUnique({ where: { taiKhoan } });
  if (!user) {
    throw new AppError('Tài khoản hoặc mật khẩu không đúng!', 401);
  }

  const isPasswordValid = await bcrypt.compare(matKhau, user.matKhau);
  if (!isPasswordValid) {
    throw new AppError('Tài khoản hoặc mật khẩu không đúng!', 401);
  }

  const accessToken = jwt.sign(
    { taiKhoan: user.taiKhoan, maLoaiNguoiDung: user.maLoaiNguoiDung },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  return {
    taiKhoan: user.taiKhoan,
    hoTen: user.hoTen,
    email: user.email,
    soDt: user.soDt,
    maNhom: user.maNhom,
    maLoaiNguoiDung: user.maLoaiNguoiDung,
    accessToken,
  };
};

const register = async ({ taiKhoan, matKhau, email, soDt, maNhom = 'GP01', hoTen }) => {
  if (!taiKhoan || !matKhau || !email || !hoTen) {
    throw new AppError('Thiếu thông tin bắt buộc (taiKhoan, matKhau, email, hoTen)!', 400);
  }

  const existing = await prisma.nguoiDung.findFirst({
    where: { OR: [{ taiKhoan }, { email }] },
  });
  if (existing) {
    throw new AppError(
      existing.taiKhoan === taiKhoan ? 'Tài khoản đã tồn tại!' : 'Email đã tồn tại!',
      400
    );
  }

  const hashedPassword = await bcrypt.hash(matKhau, 10);
  return prisma.nguoiDung.create({
    data: {
      taiKhoan,
      matKhau: hashedPassword,
      email,
      soDt: soDt || '',
      maNhom: maNhom || 'GP01',
      hoTen,
      maLoaiNguoiDung: 'KhachHang',
    },
    select: USER_SELECT,
  });
};

const getUsers = async (query) => {
  const where = buildUserFilter(query);
  return prisma.nguoiDung.findMany({ where, select: USER_SELECT });
};

const getUsersPaginated = async (query) => {
  const { currentPage, pageSize, skip } = parsePagination(query.soTrang, query.soPhanTuTrenTrang);
  const where = buildUserFilter(query);

  const [items, totalCount] = await Promise.all([
    prisma.nguoiDung.findMany({ where, select: USER_SELECT, skip, take: pageSize }),
    prisma.nguoiDung.count({ where }),
  ]);

  return buildPaginatedResult(items, totalCount, currentPage, pageSize);
};

const getUserDetailWithBookings = async (taiKhoan) => {
  const user = await prisma.nguoiDung.findUnique({
    where: { taiKhoan },
    select: {
      ...USER_SELECT,
      datVe: {
        include: {
          ghe: {
            include: {
              rapPhim: {
                include: {
                  cumRap: {
                    include: { heThongRap: true },
                  },
                },
              },
            },
          },
          lichChieu: {
            include: { phim: true },
          },
        },
        orderBy: { ngayDat: 'desc' },
      },
    },
  });

  if (!user) {
    throw new AppError('Không tìm thấy tài khoản!', 404);
  }

  const bookingMap = new Map();
  for (const ticket of user.datVe) {
    const key = ticket.maLichChieu;
    if (!bookingMap.has(key)) {
      bookingMap.set(key, {
        maVe: ticket.id,
        ngayDat: ticket.ngayDat,
        tenPhim: ticket.lichChieu.phim.tenPhim,
        hinhAnh: ticket.lichChieu.phim.hinhAnh,
        giaVe: ticket.giaVe,
        thoiLuongPhim: 120,
        danhSachGhe: [],
      });
    }
    const rap = ticket.ghe.rapPhim;
    bookingMap.get(key).danhSachGhe.push({
      maHeThongRap: rap.cumRap.heThongRap.maHeThongRap,
      tenHeThongRap: rap.cumRap.heThongRap.tenHeThongRap,
      maCumRap: rap.cumRap.maCumRap,
      tenCumRap: rap.cumRap.tenCumRap,
      maRap: rap.maRap,
      tenRap: rap.tenRap,
      maGhe: ticket.ghe.maGhe,
      tenGhe: ticket.ghe.tenGhe,
    });
  }

  const { datVe: _datVe, ...profile } = user;
  return {
    ...profile,
    loaiNguoiDung: USER_TYPES.find((t) => t.maLoaiNguoiDung === user.maLoaiNguoiDung) || null,
    thongTinDatVe: Array.from(bookingMap.values()),
  };
};

const createUserByAdmin = async (payload) => {
  const { taiKhoan, matKhau, email, soDt, maNhom = 'GP01', maLoaiNguoiDung = 'KhachHang', hoTen } =
    payload;

  if (!taiKhoan || !matKhau || !email || !hoTen) {
    throw new AppError('Thiếu thông tin bắt buộc!', 400);
  }

  const existing = await prisma.nguoiDung.findFirst({
    where: { OR: [{ taiKhoan }, { email }] },
  });
  if (existing) {
    throw new AppError('Tài khoản hoặc email đã tồn tại!', 400);
  }

  const hashedPassword = await bcrypt.hash(matKhau, 10);
  return prisma.nguoiDung.create({
    data: {
      taiKhoan,
      matKhau: hashedPassword,
      email,
      soDt: soDt || '',
      maNhom: maNhom || 'GP01',
      maLoaiNguoiDung: maLoaiNguoiDung || 'KhachHang',
      hoTen,
    },
    select: USER_SELECT,
  });
};

const updateUser = async (payload, currentUser) => {
  const { taiKhoan, matKhau, email, soDt, maNhom, maLoaiNguoiDung, hoTen } = payload;
  const targetTaiKhoan = taiKhoan || currentUser.taiKhoan;

  if (currentUser.maLoaiNguoiDung !== 'QuanTri' && targetTaiKhoan !== currentUser.taiKhoan) {
    throw new AppError('Bạn không có quyền cập nhật tài khoản người khác!', 403);
  }

  const existing = await prisma.nguoiDung.findUnique({ where: { taiKhoan: targetTaiKhoan } });
  if (!existing) {
    throw new AppError('Tài khoản không tồn tại!', 404);
  }

  const updateData = {
    hoTen: hoTen ?? existing.hoTen,
    email: email ?? existing.email,
    soDt: soDt ?? existing.soDt,
    maNhom: maNhom ?? existing.maNhom,
  };

  if (matKhau) {
    updateData.matKhau = await bcrypt.hash(matKhau, 10);
  }

  if (currentUser.maLoaiNguoiDung === 'QuanTri' && maLoaiNguoiDung) {
    updateData.maLoaiNguoiDung = maLoaiNguoiDung;
  }

  return prisma.nguoiDung.update({
    where: { taiKhoan: targetTaiKhoan },
    data: updateData,
    select: USER_SELECT,
  });
};

const deleteUser = async (taiKhoan) => {
  if (!taiKhoan) {
    throw new AppError('Vui lòng cung cấp Tài khoản cần xóa!', 400);
  }

  const existing = await prisma.nguoiDung.findUnique({ where: { taiKhoan } });
  if (!existing) {
    throw new AppError('Tài khoản không tồn tại!', 404);
  }

  await prisma.nguoiDung.delete({ where: { taiKhoan } });
  return 'Xóa người dùng thành công!';
};

module.exports = {
  getUserTypes,
  login,
  register,
  getUsers,
  getUsersPaginated,
  getUserDetailWithBookings,
  createUserByAdmin,
  updateUser,
  deleteUser,
};
