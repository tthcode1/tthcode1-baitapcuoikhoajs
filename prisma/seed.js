require('dotenv').config();
const bcrypt = require('bcryptjs');
const prisma = require('../src/config/prisma');

async function seedUsers() {
  const hashedPassword = await bcrypt.hash('123456', 10);

  await prisma.nguoiDung.upsert({
    where: { taiKhoan: 'admin' },
    update: {},
    create: {
      taiKhoan: 'admin',
      hoTen: 'Quản Trị Viên',
      email: 'admin@moviecapstone.vn',
      soDt: '0901234567',
      matKhau: hashedPassword,
      maLoaiNguoiDung: 'QuanTri',
      maNhom: 'GP01',
    },
  });

  await prisma.nguoiDung.upsert({
    where: { taiKhoan: 'khachhang01' },
    update: {},
    create: {
      taiKhoan: 'khachhang01',
      hoTen: 'Nguyễn Văn A',
      email: 'khachhang01@moviecapstone.vn',
      soDt: '0907654321',
      matKhau: hashedPassword,
      maLoaiNguoiDung: 'KhachHang',
      maNhom: 'GP01',
    },
  });
}

async function seedCinemas() {
  const systems = [
    {
      maHeThongRap: 'BHDStar',
      tenHeThongRap: 'BHD Star Cineplex',
      biDanh: 'bhd-star-cineplex',
      logo: 'https://movienew.cybersoft.edu.vn/hinhanh/bhd-star-cineplex.png',
      clusters: [
        {
          maCumRap: 'bhd-star-cineplex-bitexco',
          tenCumRap: 'BHD Star Cineplex - Bitexco',
          diaChi: 'L3-Bitexco Icon 68, 2 Hải Triều, Q.1',
          hinhAnh: 'https://s3img.vcdn.vn/123phim/2021/01/bhd-star-bitexco-16105952137769.png',
        },
        {
          maCumRap: 'bhd-star-cineplex-vincom-quang-trung',
          tenCumRap: 'BHD Star Cineplex - Vincom Quang Trung',
          diaChi: 'B1-Vincom QT, 190 Quang Trung, Gò Vấp',
          hinhAnh: 'https://s3img.vcdn.vn/123phim/2021/01/bhd-star-vincom-quang-trung-16105960645760.png',
        },
      ],
    },
    {
      maHeThongRap: 'CGV',
      tenHeThongRap: 'CGV Cinemas',
      biDanh: 'cgv-cinemas',
      logo: 'https://movienew.cybersoft.edu.vn/hinhanh/cgv.png',
      clusters: [
        {
          maCumRap: 'cgv-aeon-binh-tan',
          tenCumRap: 'CGV - Aeon Bình Tân',
          diaChi: 'Tầng 3, TTTM Aeon Mall Bình Tân, Q. Bình Tân',
          hinhAnh: 'https://s3img.vcdn.vn/123phim/2021/01/cgv-aeon-binh-tan-16105952527789.png',
        },
      ],
    },
    {
      maHeThongRap: 'Galaxy',
      tenHeThongRap: 'Galaxy Cinema',
      biDanh: 'galaxy-cinema',
      logo: 'https://movienew.cybersoft.edu.vn/hinhanh/galaxy-cinema.png',
      clusters: [
        {
          maCumRap: 'glx-nguyen-du',
          tenCumRap: 'GLX - Nguyễn Du',
          diaChi: '116 Nguyễn Du, Q.1',
          hinhAnh: 'https://s3img.vcdn.vn/123phim/2021/01/glx-nguyen-du-16105953145880.png',
        },
      ],
    },
  ];

  const createdRooms = [];

  for (const sys of systems) {
    await prisma.heThongRap.upsert({
      where: { maHeThongRap: sys.maHeThongRap },
      update: {},
      create: {
        maHeThongRap: sys.maHeThongRap,
        tenHeThongRap: sys.tenHeThongRap,
        biDanh: sys.biDanh,
        logo: sys.logo,
      },
    });

    for (const cluster of sys.clusters) {
      await prisma.cumRap.upsert({
        where: { maCumRap: cluster.maCumRap },
        update: {},
        create: {
          maCumRap: cluster.maCumRap,
          tenCumRap: cluster.tenCumRap,
          diaChi: cluster.diaChi,
          hinhAnh: cluster.hinhAnh,
          maHeThongRap: sys.maHeThongRap,
        },
      });

      const existingRooms = await prisma.rapPhim.findMany({
        where: { maCumRap: cluster.maCumRap },
      });

      if (existingRooms.length === 0) {
        for (let i = 1; i <= 2; i += 1) {
          const room = await prisma.rapPhim.create({
            data: {
              tenRap: `Rạp ${i}`,
              maCumRap: cluster.maCumRap,
            },
          });
          createdRooms.push(room);

          const seats = [];
          for (let s = 1; s <= 20; s += 1) {
            seats.push({
              tenGhe: String(s).padStart(2, '0'),
              loaiGhe: s > 16 ? 'Vip' : 'Thuong',
              maRap: room.maRap,
            });
          }
          await prisma.ghe.createMany({ data: seats });
        }
      } else {
        createdRooms.push(...existingRooms);
      }
    }
  }

  return createdRooms;
}

async function seedMoviesAndShowtimes(rooms) {
  const existingMovies = await prisma.phim.count();
  if (existingMovies > 0) return;

  const moviesData = [
    {
      tenPhim: 'Đào, Phở và Piano',
      biDanh: 'dao-pho-va-piano',
      trailer: 'https://www.youtube.com/watch?v=example1',
      hinhAnh: 'https://movienew.cybersoft.edu.vn/hinhanh/dao-pho-va-piano.jpg',
      moTa: 'Câu chuyện tình yêu lãng mạn và bi tráng trong những ngày cuối cùng của trận chiến bảo vệ Thủ đô năm 1946.',
      ngayKhoiChieu: new Date('2025-02-10T00:00:00.000Z'),
      danhGia: 9,
      hot: true,
      dangChieu: true,
      sapChieu: false,
      maNhom: 'GP01',
    },
    {
      tenPhim: 'Dune: Hành Tinh Cát - Phần 2',
      biDanh: 'dune-hanh-tinh-cat-phan-2',
      trailer: 'https://www.youtube.com/watch?v=example2',
      hinhAnh: 'https://movienew.cybersoft.edu.vn/hinhanh/dune-2.jpg',
      moTa: 'Paul Atreides hợp nhất với người Fremen trong cuộc chiến trả thù những kẻ đã hủy hoại gia đình mình.',
      ngayKhoiChieu: new Date('2025-03-01T00:00:00.000Z'),
      danhGia: 10,
      hot: true,
      dangChieu: true,
      sapChieu: false,
      maNhom: 'GP01',
    },
    {
      tenPhim: 'Mai',
      biDanh: 'mai',
      trailer: 'https://www.youtube.com/watch?v=example3',
      hinhAnh: 'https://movienew.cybersoft.edu.vn/hinhanh/mai.jpg',
      moTa: 'Bộ phim tâm lý tình cảm xoay quanh cuộc đời đầy biến cố của Mai và mối tình với Dương.',
      ngayKhoiChieu: new Date('2025-02-14T00:00:00.000Z'),
      danhGia: 8,
      hot: false,
      dangChieu: true,
      sapChieu: false,
      maNhom: 'GP01',
    },
    {
      tenPhim: 'Kung Fu Panda 4',
      biDanh: 'kung-fu-panda-4',
      trailer: 'https://www.youtube.com/watch?v=example4',
      hinhAnh: 'https://movienew.cybersoft.edu.vn/hinhanh/kung-fu-panda-4.jpg',
      moTa: 'Po được chọn trở thành Thủ lĩnh Tinh thần của Thung lũng Bình Yên và phải tìm người kế nhiệm Thần Long Đại Hiệp.',
      ngayKhoiChieu: new Date('2026-06-01T00:00:00.000Z'),
      danhGia: 9,
      hot: true,
      dangChieu: false,
      sapChieu: true,
      maNhom: 'GP01',
    },
  ];

  const createdMovies = [];
  for (const movie of moviesData) {
    createdMovies.push(await prisma.phim.create({ data: movie }));
  }

  for (let i = 0; i < 3; i += 1) {
    await prisma.banner.create({
      data: {
        maPhim: createdMovies[i].maPhim,
        hinhAnh: createdMovies[i].hinhAnh,
      },
    });
  }

  if (rooms.length > 0) {
    const showtimes = [
      {
        maPhim: createdMovies[0].maPhim,
        maRap: rooms[0].maRap,
        ngayChieuGioChieu: new Date('2026-12-28T19:00:00.000Z'),
        giaVe: 75000,
        maNhom: 'GP01',
      },
      {
        maPhim: createdMovies[1].maPhim,
        maRap: rooms[1]?.maRap || rooms[0].maRap,
        ngayChieuGioChieu: new Date('2026-12-29T20:30:00.000Z'),
        giaVe: 90000,
        maNhom: 'GP01',
      },
    ];

    for (const st of showtimes) {
      await prisma.lichChieu.create({ data: st });
    }
  }
}

async function main() {
  await seedUsers();
  const rooms = await seedCinemas();
  await seedMoviesAndShowtimes(rooms);
  console.log('Seed dữ liệu thành công!');
}

main()
  .catch((err) => {
    console.error('Seed thất bại:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
