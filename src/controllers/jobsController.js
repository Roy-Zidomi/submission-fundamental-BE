const { randomUUID } = require("crypto");
const pool = require("../db/pool");
const ApiError = require("../utils/apiError");

const toJobResponse = (row) => ({
  id: row.id,
  title: row.title,
  description: row.description,
  companyId: row.company_id,
  companyName: row.company_name,
  categoryId: row.category_id,
  categoryName: row.category_name,
  location: row.location,
  employmentType: row.employment_type,
  salaryMin: row.salary_min,
  salaryMax: row.salary_max,
  isActive: row.is_active,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const baseQuery = `
  SELECT
    j.id,
    j.title,
    j.description,
    j.company_id,
    c.name AS company_name,
    j.category_id,
    cg.name AS category_name,
    j.location,
    j.employment_type,
    j.salary_min,
    j.salary_max,
    j.is_active,
    j.created_at,
    j.updated_at
  FROM jobs j
  JOIN companies c ON c.id = j.company_id
  JOIN categories cg ON cg.id = j.category_id
`;

const listJobs = async (req, res) => {
  const title = req.query.title || null;
  const companyName = req.query["company-name"] || null;

  const conditions = [];
  const values = [];

  if (title) {
    values.push(`%${title}%`);
    conditions.push(`j.title ILIKE $${values.length}`);
  }

  if (companyName) {
    values.push(`%${companyName}%`);
    conditions.push(`c.name ILIKE $${values.length}`);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const query = {
    text: `${baseQuery} ${whereClause} ORDER BY j.created_at DESC`,
    values,
  };

  const { rows } = await pool.query(query);
  return res.json({
    status: "success",
    data: {
      jobs: rows.map(toJobResponse),
    },
  });
};

const getJobById = async (req, res, next) => {
  const { id } = req.params;
  const query = {
    text: `${baseQuery} WHERE j.id = $1`,
    values: [id],
  };

  const { rows } = await pool.query(query);
  if (!rows.length) {
    return next(new ApiError(404, "Job not found"));
  }

  return res.json({
    status: "success",
    data: {
      job: toJobResponse(rows[0]),
    },
  });
};

const listJobsByCompany = async (req, res) => {
  const { companyId } = req.params;
  const { rows } = await pool.query({
    text: `${baseQuery} WHERE j.company_id = $1 ORDER BY j.created_at DESC`,
    values: [companyId],
  });
  return res.json({
    status: "success",
    data: {
      jobs: rows.map(toJobResponse),
    },
  });
};

const listJobsByCategory = async (req, res) => {
  const { categoryId } = req.params;
  const { rows } = await pool.query({
    text: `${baseQuery} WHERE j.category_id = $1 ORDER BY j.created_at DESC`,
    values: [categoryId],
  });
  return res.json({
    status: "success",
    data: {
      jobs: rows.map(toJobResponse),
    },
  });
};

const createJob = async (req, res) => {
  const {
    title,
    description,
    companyId,
    categoryId,
    location,
    employmentType,
    salaryMin,
    salaryMax,
    isActive,
  } = req.body;

  const { rows } = await pool.query({
    text: `
      INSERT INTO jobs (
        id, title, description, company_id, category_id,
        location, employment_type, salary_min, salary_max, is_active, created_by
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING id
    `,
    values: [
      randomUUID(),
      title,
      description,
      companyId,
      categoryId,
      location || null,
      employmentType,
      salaryMin ?? null,
      salaryMax ?? null,
      isActive,
      req.auth.userId,
    ],
  });

  const detail = await pool.query({
    text: `${baseQuery} WHERE j.id = $1`,
    values: [rows[0].id],
  });

  return res.status(201).json({
    status: "success",
    data: {
      job: toJobResponse(detail.rows[0]),
    },
  });
};

const updateJob = async (req, res, next) => {
  const { id } = req.params;
  const {
    title,
    description,
    companyId,
    categoryId,
    location,
    employmentType,
    salaryMin,
    salaryMax,
    isActive,
  } = req.body;
  const current = await pool.query({
    text: `
      SELECT
        id, title, description, company_id, category_id, location,
        employment_type, salary_min, salary_max, is_active
      FROM jobs
      WHERE id = $1
    `,
    values: [id],
  });
  if (!current.rows.length) {
    return next(new ApiError(404, "Job not found"));
  }
  const existing = current.rows[0];

  const result = await pool.query({
    text: `
      UPDATE jobs
      SET title = $1,
          description = $2,
          company_id = $3,
          category_id = $4,
          location = $5,
          employment_type = $6,
          salary_min = $7,
          salary_max = $8,
          is_active = $9,
          updated_at = NOW()
      WHERE id = $10
      RETURNING id
    `,
    values: [
      title ?? existing.title,
      description ?? existing.description,
      companyId ?? existing.company_id,
      categoryId ?? existing.category_id,
      location !== undefined ? location : existing.location,
      employmentType ?? existing.employment_type,
      salaryMin !== undefined ? salaryMin : existing.salary_min,
      salaryMax !== undefined ? salaryMax : existing.salary_max,
      isActive !== undefined ? isActive : existing.is_active,
      id,
    ],
  });

  const detail = await pool.query({
    text: `${baseQuery} WHERE j.id = $1`,
    values: [id],
  });

  return res.json({
    status: "success",
    data: {
      job: toJobResponse(detail.rows[0]),
    },
  });
};

const deleteJob = async (req, res, next) => {
  const { id } = req.params;
  const result = await pool.query({
    text: "DELETE FROM jobs WHERE id = $1 RETURNING id",
    values: [id],
  });

  if (!result.rows.length) {
    return next(new ApiError(404, "Job not found"));
  }

  return res.json({
    status: "success",
    message: "Job deleted",
  });
};

module.exports = {
  listJobs,
  getJobById,
  listJobsByCompany,
  listJobsByCategory,
  createJob,
  updateJob,
  deleteJob,
};
