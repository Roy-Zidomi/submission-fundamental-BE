const { randomUUID } = require("crypto");
const pool = require("../db/pool");
const ApiError = require("../utils/apiError");

const baseQuery = `
  SELECT
    a.id,
    a.user_id,
    u.full_name AS user_name,
    a.job_id,
    j.title AS job_title,
    a.status,
    a.cover_letter,
    a.created_at,
    a.updated_at
  FROM applications a
  JOIN users u ON u.id = a.user_id
  JOIN jobs j ON j.id = a.job_id
`;

const toApplicationResponse = (row) => ({
  id: row.id,
  userId: row.user_id,
  userName: row.user_name,
  jobId: row.job_id,
  jobTitle: row.job_title,
  status: row.status,
  coverLetter: row.cover_letter,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const applyJob = async (req, res) => {
  const { jobId, coverLetter } = req.body;
  const { rows } = await pool.query({
    text: `
      INSERT INTO applications (id, user_id, job_id, status, cover_letter)
      VALUES ($1, $2, $3, 'pending', $4)
      RETURNING id
    `,
    values: [randomUUID(), req.auth.userId, jobId, coverLetter || null],
  });

  const detail = await pool.query({
    text: `${baseQuery} WHERE a.id = $1`,
    values: [rows[0].id],
  });

  return res.status(201).json({
    status: "success",
    data: {
      application: toApplicationResponse(detail.rows[0]),
    },
  });
};

const listApplications = async (_req, res) => {
  const { rows } = await pool.query({
    text: `${baseQuery} ORDER BY a.created_at DESC`,
  });

  return res.json({
    status: "success",
    data: {
      applications: rows.map(toApplicationResponse),
    },
  });
};

const getApplicationById = async (req, res, next) => {
  const { id } = req.params;
  const { rows } = await pool.query({
    text: `${baseQuery} WHERE a.id = $1`,
    values: [id],
  });
  if (!rows.length) {
    return next(new ApiError(404, "Application not found"));
  }

  return res.json({
    status: "success",
    data: {
      application: toApplicationResponse(rows[0]),
    },
  });
};

const getApplicationsByUser = async (req, res) => {
  const { userId } = req.params;
  const { rows } = await pool.query({
    text: `${baseQuery} WHERE a.user_id = $1 ORDER BY a.created_at DESC`,
    values: [userId],
  });

  return res.json({
    status: "success",
    data: {
      applications: rows.map(toApplicationResponse),
    },
  });
};

const getApplicationsByJob = async (req, res) => {
  const { jobId } = req.params;
  const { rows } = await pool.query({
    text: `${baseQuery} WHERE a.job_id = $1 ORDER BY a.created_at DESC`,
    values: [jobId],
  });

  return res.json({
    status: "success",
    data: {
      applications: rows.map(toApplicationResponse),
    },
  });
};

const updateApplication = async (req, res, next) => {
  const { id } = req.params;
  const { status, coverLetter } = req.body;

  const result = await pool.query({
    text: `
      UPDATE applications
      SET status = $1,
          cover_letter = $2,
          updated_at = NOW()
      WHERE id = $3
      RETURNING id
    `,
    values: [status, coverLetter || null, id],
  });

  if (!result.rows.length) {
    return next(new ApiError(404, "Application not found"));
  }

  const detail = await pool.query({
    text: `${baseQuery} WHERE a.id = $1`,
    values: [id],
  });

  return res.json({
    status: "success",
    data: {
      application: toApplicationResponse(detail.rows[0]),
    },
  });
};

const deleteApplication = async (req, res, next) => {
  const { id } = req.params;
  const result = await pool.query({
    text: "DELETE FROM applications WHERE id = $1 RETURNING id",
    values: [id],
  });
  if (!result.rows.length) {
    return next(new ApiError(404, "Application not found"));
  }

  return res.json({
    status: "success",
    message: "Application deleted",
  });
};

const getMyApplications = async (req, res) => {
  const { rows } = await pool.query({
    text: `${baseQuery} WHERE a.user_id = $1 ORDER BY a.created_at DESC`,
    values: [req.auth.userId],
  });

  return res.json({
    status: "success",
    data: {
      applications: rows.map(toApplicationResponse),
    },
  });
};

module.exports = {
  applyJob,
  listApplications,
  getApplicationById,
  getApplicationsByUser,
  getApplicationsByJob,
  updateApplication,
  deleteApplication,
  getMyApplications,
};
