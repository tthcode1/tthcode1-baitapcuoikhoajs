const prisma = require('../config/prisma');
const { AppError } = require('../utils/responseHelper');
const { toSlug, parseFlexibleDate } = require('../utils/slugHelper');
const { parsePagination, buildPaginatedResult } = require('../utils/paginationHelper');

const parseBoolean = (val, fallback = false) => {
  if (val === undefined || val === null || val === '') return fallback;
  if (typeof val === 'boolean') return val;
  return String(val).toLowerCase() === 'true';
};

const buildImageUrl = (file, req) => {
  if (!file) return null;
  if (file.buffer) {
    return `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
  }
  const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;
  return `${baseUrl}/images/${file.filename}`;
};

const buildMovieFilter = ({ maNhom, tenPhim, tuNgay, denNgay }) => {
  const where = {};
  if (maNhom) {
    where.maNhom = maNhom;
  }
  if (tenPhim) {
    where.tenPhim = { contains: tenPhim };
  }
  if (tuNgay || denNgay) {
    where.ngayKhoiChieu = {};
    const start = parseFlexibleDate(tuNgay);
    const end = parseFlexibleDate(denNgay);
    if (start) where.ngayKhoiChieu.gte = start;
    if (end) {
      end.setHours(23, 59, 59, 999);
      where.ngayKhoiChieu.lte = end;
    }
  }
  return where;
};

const getBanners = async () => {
  return prisma.banner.findMany({ orderBy: { maBanner: 'asc' } });
};

const getMovies = async (query) => {
  const where = buildMovieFilter(query);
  return prisma.phim.findMany({ where, orderBy: { maPhim: 'asc' } });
};

const getMoviesPaginated = async (query) => {
  const { currentPage, pageSize, skip } = parsePagination(query.soTrang, query.soPhanTuTrenTrang);
  const where = buildMovieFilter(query);

  const [items, totalCount] = await Promise.all([
    prisma.phim.findMany({ where, skip, take: pageSize, orderBy: { maPhim: 'asc' } }),
    prisma.phim.count({ where }),
  ]);

  return buildPaginatedResult(items, totalCount, currentPage, pageSize);
};

const getMovieById = async (maPhim) => {
  const id = parseInt(maPhim, 10);
  if (!id) {
    throw new AppError('Mã phim không hợp lệ!', 400);
  }

  const movie = await prisma.phim.findUnique({ where: { maPhim: id } });
  if (!movie) {
    throw new AppError('Không tìm thấy phim!', 404);
  }
  return movie;
};

const createMovie = async (body, file, req) => {
  const { tenPhim, trailer = '', moTa = '', ngayKhoiChieu, dangChieu, sapChieu, hot, danhGia, maNhom = 'GP01' } =
    body;

  if (!tenPhim) {
    throw new AppError('Vui lòng nhập tên phim!', 400);
  }

  const parsedDate = parseFlexibleDate(ngayKhoiChieu) || new Date();
  const hinhAnh = buildImageUrl(file, req) || body.hinhAnh || '';

  return prisma.phim.create({
    data: {
      tenPhim,
      biDanh: toSlug(tenPhim),
      trailer,
      moTa,
      hinhAnh,
      ngayKhoiChieu: parsedDate,
      danhGia: parseInt(danhGia, 10) || 10,
      hot: parseBoolean(hot, false),
      dangChieu: parseBoolean(dangChieu, true),
      sapChieu: parseBoolean(sapChieu, false),
      maNhom: maNhom || 'GP01',
    },
  });
};

const updateMovie = async (body, file, req) => {
  const maPhim = parseInt(body.maPhim, 10);
  if (!maPhim) {
    throw new AppError('Mã phim không hợp lệ!', 400);
  }

  const existing = await prisma.phim.findUnique({ where: { maPhim } });
  if (!existing) {
    throw new AppError('Không tìm thấy phim để cập nhật!', 404);
  }

  const newImage = buildImageUrl(file, req);
  const parsedDate = body.ngayKhoiChieu ? parseFlexibleDate(body.ngayKhoiChieu) : existing.ngayKhoiChieu;
  const tenPhim = body.tenPhim ?? existing.tenPhim;

  return prisma.phim.update({
    where: { maPhim },
    data: {
      tenPhim,
      biDanh: toSlug(tenPhim),
      trailer: body.trailer ?? existing.trailer,
      moTa: body.moTa ?? existing.moTa,
      hinhAnh: newImage || body.hinhAnh || existing.hinhAnh,
      ngayKhoiChieu: parsedDate || existing.ngayKhoiChieu,
      danhGia: body.danhGia !== undefined ? parseInt(body.danhGia, 10) || existing.danhGia : existing.danhGia,
      hot: body.hot !== undefined ? parseBoolean(body.hot, existing.hot) : existing.hot,
      dangChieu: body.dangChieu !== undefined ? parseBoolean(body.dangChieu, existing.dangChieu) : existing.dangChieu,
      sapChieu: body.sapChieu !== undefined ? parseBoolean(body.sapChieu, existing.sapChieu) : existing.sapChieu,
      maNhom: body.maNhom ?? existing.maNhom,
    },
  });
};

const uploadMovieImage = async ({ tenPhim, maNhom = 'GP01' }, file, req) => {
  if (!file) {
    throw new AppError('Vui lòng chọn file hình ảnh!', 400);
  }
  if (!tenPhim) {
    throw new AppError('Vui lòng truyền tenPhim!', 400);
  }

  const movie = await prisma.phim.findFirst({
    where: { tenPhim, maNhom },
  });
  if (!movie) {
    throw new AppError('Không tìm thấy phim khớp với tenPhim và maNhom!', 404);
  }

  const hinhAnh = buildImageUrl(file, req);
  return prisma.phim.update({
    where: { maPhim: movie.maPhim },
    data: { hinhAnh },
  });
};

const deleteMovie = async (maPhim) => {
  const id = parseInt(maPhim, 10);
  if (!id) {
    throw new AppError('Mã phim không hợp lệ!', 400);
  }

  const existing = await prisma.phim.findUnique({ where: { maPhim: id } });
  if (!existing) {
    throw new AppError('Không tìm thấy phim để xóa!', 404);
  }

  await prisma.phim.delete({ where: { maPhim: id } });
  return 'Xóa phim thành công!';
};

module.exports = {
  getBanners,
  getMovies,
  getMoviesPaginated,
  getMovieById,
  createMovie,
  updateMovie,
  uploadMovieImage,
  deleteMovie,
};
