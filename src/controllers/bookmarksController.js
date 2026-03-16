const { randomUUID } = require("crypto");
const pool = require("../db/pool");
const ApiError = require("../utils/apiError");

const baseQuery = `
  SELECT
    b.id,
    b.user_id,
    b.job_id,
    j.title AS job_title,
    c.name AS company_name,
    b.created_at
  FROM bookmarks b
  JOIN jobs j ON j.id = b.job_id
  JOIN companies c ON c.id = j.company_id
`;

const toBookmarkResponse = (row) => ({
  id: row.id,
  userId: row.user_id,
  jobId: row.job_id,
  jobTitle: row.job_title,
  companyName: row.company_name,
  createdAt: row.created_at,
});

const createBookmark = async (req, res) => {
  const { jobId } = req.params;
  const { rows } = await pool.query({
    text: `
      INSERT INTO bookmarks (id, user_id, job_id)
      VALUES ($1, $2, $3)
      RETURNING id
    `,
    values: [randomUUID(), req.auth.userId, jobId],
  });

  const detail = await pool.query({
    text: `${baseQuery} WHERE b.id = $1`,
    values: [rows[0].id],
  });

  return res.status(201).json({
    status: "success",
    data: {
      bookmark: toBookmarkResponse(detail.rows[0]),
    },
  });
};

const getBookmarkDetail = async (req, res, next) => {
  const { jobId, id } = req.params;
  const { rows } = await pool.query({
    text: `${baseQuery} WHERE b.id = $1 AND b.job_id = $2`,
    values: [id, jobId],
  });
  if (!rows.length) {
    return next(new ApiError(404, "Bookmark not found"));
  }

  return res.json({
    status: "success",
    data: {
      bookmark: toBookmarkResponse(rows[0]),
    },
  });
};

const deleteBookmarkByUserAndJob = async (req, res, next) => {
  const { jobId } = req.params;
  const result = await pool.query({
    text: `
      DELETE FROM bookmarks
      WHERE job_id = $1 AND user_id = $2
      RETURNING id
    `,
    values: [jobId, req.auth.userId],
  });

  if (!result.rows.length) {
    return next(new ApiError(404, "Bookmark not found"));
  }

  return res.json({
    status: "success",
    message: "Bookmark deleted",
  });
};

const listMyBookmarks = async (req, res) => {
  const { rows } = await pool.query({
    text: `${baseQuery} WHERE b.user_id = $1 ORDER BY b.created_at DESC`,
    values: [req.auth.userId],
  });

  return res.json({
    status: "success",
    data: {
      bookmarks: rows.map(toBookmarkResponse),
    },
  });
};

module.exports = {
  createBookmark,
  getBookmarkDetail,
  deleteBookmarkByUserAndJob,
  listMyBookmarks,
};
