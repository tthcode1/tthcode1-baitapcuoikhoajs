const prisma = require('../config/prisma');
const { AppError } = require('../utils/responseHelper');
const { parseFlexibleDate } = require('../utils/slugHelper');

const getTicketRoomList = async (maLichChieu) => {
  const showtimeId = parseInt(maLichChieu, 10);
  if (!showtimeId) {
    throw new AppError('Mã lịch chiếu không hợp lệ!', 400);
  }

  const showtime = await prisma.lichChieu.findUnique({
    where: { maLichChieu: showtimeId },
    include: {
      phim: true,
      rapPhim: {
        include: {
          cumRap: true,
          ghe: { orderBy: { maGhe: 'asc' } },
        },
      },
      datVe: true,
    },
  });

  if (!showtime) {
    throw new AppError('Không tìm thấy lịch chiếu!', 404);
  }

  const bookedSeatMap = new Map(showtime.datVe.map((b) => [b.maGhe, b.taiKhoan]));

  const dt = showtime.ngayChieuGioChieu;
  const ngayChieu = dt.toLocaleDateString('vi-VN');
  const gioChieu = dt.toTimeString().slice(0, 5);

  const thongTinPhim = {
    maLichChieu: showtime.maLichChieu,
    tenCumRap: showtime.rapPhim.cumRap.tenCumRap,
    tenRap: showtime.rapPhim.tenRap,
    diaChi: showtime.rapPhim.cumRap.diaChi,
    tenPhim: showtime.phim.tenPhim,
    hinhAnh: showtime.phim.hinhAnh,
    ngayChieu,
    gioChieu,
  };

  const danhSachGhe = showtime.rapPhim.ghe.map((seat, index) => {
    const taiKhoanNguoiDat = bookedSeatMap.get(seat.maGhe) || null;
    const isVip = seat.loaiGhe === 'Vip';
    return {
      maGhe: seat.maGhe,
      tenGhe: seat.tenGhe,
      maRap: seat.maRap,
      loaiGhe: seat.loaiGhe,
      stt: String(index + 1).padStart(2, '0'),
      giaVe: isVip ? showtime.giaVe + 15000 : showtime.giaVe,
      daDat: Boolean(taiKhoanNguoiDat),
      taiKhoanNguoiDat,
    };
  });

  return { thongTinPhim, danhSachGhe };
};

const bookTickets = async ({ maLichChieu, danhSachVe }, taiKhoan) => {
  const showtimeId = parseInt(maLichChieu, 10);
  if (!showtimeId || !Array.isArray(danhSachVe) || danhSachVe.length === 0) {
    throw new AppError('Thông tin đặt vé không hợp lệ!', 400);
  }

  const showtime = await prisma.lichChieu.findUnique({
    where: { maLichChieu: showtimeId },
    include: { rapPhim: { include: { ghe: true } } },
  });
  if (!showtime) {
    throw new AppError('Lịch chiếu không tồn tại!', 404);
  }

  const validSeatIds = new Set(showtime.rapPhim.ghe.map((g) => g.maGhe));
  const requestedSeatIds = danhSachVe.map((v) => parseInt(v.maGhe, 10));

  for (const seatId of requestedSeatIds) {
    if (!validSeatIds.has(seatId)) {
      throw new AppError(`Ghế ${seatId} không thuộc rạp của lịch chiếu này!`, 400);
    }
  }

  const existingBookings = await prisma.datVe.findMany({
    where: {
      maLichChieu: showtimeId,
      maGhe: { in: requestedSeatIds },
    },
  });

  if (existingBookings.length > 0) {
    const takenIds = existingBookings.map((b) => b.maGhe).join(', ');
    throw new AppError(`Ghế ${takenIds} đã có người đặt!`, 400);
  }

  await prisma.$transaction(
    danhSachVe.map((ve) =>
      prisma.datVe.create({
        data: {
          taiKhoan,
          maLichChieu: showtimeId,
          maGhe: parseInt(ve.maGhe, 10),
          giaVe: Number(ve.giaVe) || showtime.giaVe,
        },
      })
    )
  );

  return 'Đặt vé thành công!';
};

const createShowtime = async ({ maPhim, ngayChieuGioChieu, maRap, giaVe }) => {
  const movieId = parseInt(maPhim, 10);
  const roomId = parseInt(maRap, 10);
  const price = Number(giaVe);
  const showDate = parseFlexibleDate(ngayChieuGioChieu);

  if (!movieId || !roomId || !price || !showDate) {
    throw new AppError('Thông tin tạo lịch chiếu không hợp lệ!', 400);
  }

  const [movie, room] = await Promise.all([
    prisma.phim.findUnique({ where: { maPhim: movieId } }),
    prisma.rapPhim.findUnique({ where: { maRap: roomId } }),
  ]);

  if (!movie) throw new AppError('Phim không tồn tại!', 404);
  if (!room) throw new AppError('Rạp phim không tồn tại!', 404);

  return prisma.lichChieu.create({
    data: {
      maPhim: movieId,
      maRap: roomId,
      ngayChieuGioChieu: showDate,
      giaVe: price,
      maNhom: movie.maNhom || 'GP01',
    },
  });
};

module.exports = {
  getTicketRoomList,
  bookTickets,
  createShowtime,
};
