const prisma = require('../config/prisma');
const { AppError } = require('../utils/responseHelper');

const getCinemaSystems = async (maHeThongRap) => {
  const where = maHeThongRap ? { maHeThongRap } : {};
  return prisma.heThongRap.findMany({ where });
};

const getCinemaClustersBySystem = async (maHeThongRap) => {
  if (!maHeThongRap) {
    throw new AppError('Vui lòng truyền maHeThongRap!', 400);
  }

  const clusters = await prisma.cumRap.findMany({
    where: { maHeThongRap },
    include: {
      rapPhim: {
        select: {
          maRap: true,
          tenRap: true,
        },
      },
    },
  });

  return clusters.map((cluster) => ({
    maCumRap: cluster.maCumRap,
    tenCumRap: cluster.tenCumRap,
    diaChi: cluster.diaChi,
    danhSachRap: cluster.rapPhim,
  }));
};

const getShowtimesByCinemaSystem = async ({ maHeThongRap, maNhom = 'GP01' }) => {
  const whereSystem = maHeThongRap ? { maHeThongRap } : {};

  const systems = await prisma.heThongRap.findMany({
    where: whereSystem,
    include: {
      cumRap: {
        include: {
          rapPhim: {
            include: {
              lichChieu: {
                where: maNhom ? { maNhom } : {},
                include: { phim: true },
                orderBy: { ngayChieuGioChieu: 'asc' },
              },
            },
          },
        },
      },
    },
  });

  return systems.map((sys) => ({
    maHeThongRap: sys.maHeThongRap,
    tenHeThongRap: sys.tenHeThongRap,
    logo: sys.logo,
    mahom: maNhom,
    lstCumRap: sys.cumRap.map((cluster) => {
      const movieMap = new Map();

      for (const rap of cluster.rapPhim) {
        for (const lc of rap.lichChieu) {
          if (!movieMap.has(lc.maPhim)) {
            movieMap.set(lc.maPhim, {
              maPhim: lc.phim.maPhim,
              tenPhim: lc.phim.tenPhim,
              hinhAnh: lc.phim.hinhAnh,
              hot: lc.phim.hot,
              dangChieu: lc.phim.dangChieu,
              sapChieu: lc.phim.sapChieu,
              lstLichChieuTheoPhim: [],
            });
          }
          movieMap.get(lc.maPhim).lstLichChieuTheoPhim.push({
            maLichChieu: lc.maLichChieu,
            maRap: String(rap.maRap),
            tenRap: rap.tenRap,
            ngayChieuGioChieu: lc.ngayChieuGioChieu,
            giaVe: lc.giaVe,
          });
        }
      }

      return {
        maCumRap: cluster.maCumRap,
        tenCumRap: cluster.tenCumRap,
        hinhAnh: cluster.hinhAnh,
        diaChi: cluster.diaChi,
        danhSachPhim: Array.from(movieMap.values()),
      };
    }),
  }));
};

const getShowtimesByMovie = async (maPhim) => {
  const movieId = parseInt(maPhim, 10);
  if (!movieId) {
    throw new AppError('Mã phim không hợp lệ!', 400);
  }

  const movie = await prisma.phim.findUnique({
    where: { maPhim: movieId },
    include: {
      lichChieu: {
        include: {
          rapPhim: {
            include: {
              cumRap: {
                include: { heThongRap: true },
              },
            },
          },
        },
        orderBy: { ngayChieuGioChieu: 'asc' },
      },
    },
  });

  if (!movie) {
    throw new AppError('Không tìm thấy phim!', 404);
  }

  const systemMap = new Map();

  for (const lc of movie.lichChieu) {
    const rap = lc.rapPhim;
    const cluster = rap.cumRap;
    const sys = cluster.heThongRap;

    if (!systemMap.has(sys.maHeThongRap)) {
      systemMap.set(sys.maHeThongRap, {
        maHeThongRap: sys.maHeThongRap,
        tenHeThongRap: sys.tenHeThongRap,
        logo: sys.logo,
        cumRapChieuMap: new Map(),
      });
    }

    const sysEntry = systemMap.get(sys.maHeThongRap);
    if (!sysEntry.cumRapChieuMap.has(cluster.maCumRap)) {
      sysEntry.cumRapChieuMap.set(cluster.maCumRap, {
        maCumRap: cluster.maCumRap,
        tenCumRap: cluster.tenCumRap,
        hinhAnh: cluster.hinhAnh,
        diaChi: cluster.diaChi,
        lichChieuPhim: [],
      });
    }

    sysEntry.cumRapChieuMap.get(cluster.maCumRap).lichChieuPhim.push({
      maLichChieu: String(lc.maLichChieu),
      maRap: String(rap.maRap),
      tenRap: rap.tenRap,
      ngayChieuGioChieu: lc.ngayChieuGioChieu,
      giaVe: lc.giaVe,
      thoiLuong: 120,
    });
  }

  const heThongRapChieu = Array.from(systemMap.values()).map((sys) => ({
    maHeThongRap: sys.maHeThongRap,
    tenHeThongRap: sys.tenHeThongRap,
    logo: sys.logo,
    cumRapChieu: Array.from(sys.cumRapChieuMap.values()),
  }));

  const { lichChieu: _lichChieu, ...movieInfo } = movie;
  return {
    ...movieInfo,
    heThongRapChieu,
  };
};

module.exports = {
  getCinemaSystems,
  getCinemaClustersBySystem,
  getShowtimesByCinemaSystem,
  getShowtimesByMovie,
};
