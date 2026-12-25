const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');
const { AppError } = require('../utils/responseHelper');

const authenticate = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Không tìm thấy access token!', 401);
    }

    const token = authHeader.slice(7).trim();
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await prisma.nguoiDung.findUnique({
      where: { taiKhoan: decoded.taiKhoan },
    });

    if (!user) {
      throw new AppError('Tài khoản không tồn tại hoặc token không hợp lệ!', 401);
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return next(new AppError('Token không hợp lệ hoặc đã hết hạn!', 401));
    }
    next(error);
  }
};

const requireAdmin = (req, _res, next) => {
  if (!req.user || req.user.maLoaiNguoiDung !== 'QuanTri') {
    return next(new AppError('Bạn không có quyền truy cập chức năng này (yêu cầu QuanTri)!', 403));
  }
  next();
};

module.exports = { authenticate, requireAdmin };
