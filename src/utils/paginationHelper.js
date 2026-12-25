/**
 * Parse pagination query parameters with safe defaults.
 */
const parsePagination = (soTrang = 1, soPhanTuTrenTrang = 10) => {
  const currentPage = Math.max(1, parseInt(soTrang, 10) || 1);
  const pageSize = Math.max(1, Math.min(100, parseInt(soPhanTuTrenTrang, 10) || 10));
  const skip = (currentPage - 1) * pageSize;

  return { currentPage, pageSize, skip };
};

/**
 * Build paginated response payload matching Cybersoft Movie API.
 */
const buildPaginatedResult = (items, totalCount, currentPage, pageSize) => {
  const totalPages = Math.ceil(totalCount / pageSize);
  return {
    currentPage,
    count: items.length,
    totalPages,
    totalCount,
    items,
  };
};

module.exports = { parsePagination, buildPaginatedResult };
