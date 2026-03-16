const { randomUUID } = require("crypto");
const pool = require("../db/pool");
const ApiError = require("../utils/apiError");

const toCompanyResponse = (row) => ({
  id: row.id,
  name: row.name,
  description: row.description,
  website: row.website,
  location: row.location,
  createdBy: row.created_by,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const listCompanies = async (_req, res) => {
  const { rows } = await pool.query({
    text: `
      SELECT id, name, description, website, location, created_by, created_at, updated_at
      FROM companies
      ORDER BY created_at DESC
    `,
  });

  return res.json({
    status: "success",
    data: {
      companies: rows.map(toCompanyResponse),
    },
  });
};

const getCompanyById = async (req, res, next) => {
  const { id } = req.params;
  const { rows } = await pool.query({
    text: `
      SELECT id, name, description, website, location, created_by, created_at, updated_at
      FROM companies
      WHERE id = $1
    `,
    values: [id],
  });
  if (!rows.length) {
    return next(new ApiError(404, "Company not found"));
  }

  return res.json({
    status: "success",
    data: {
      company: toCompanyResponse(rows[0]),
    },
  });
};

const createCompany = async (req, res) => {
  const { name, description, website, location } = req.body;
  const { rows } = await pool.query({
    text: `
      INSERT INTO companies (id, name, description, website, location, created_by)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, name, description, website, location, created_by, created_at, updated_at
    `,
    values: [randomUUID(), name, description || null, website || null, location || null, req.auth.userId],
  });

  return res.status(201).json({
    status: "success",
    data: {
      company: toCompanyResponse(rows[0]),
    },
  });
};

const updateCompany = async (req, res, next) => {
  const { id } = req.params;
  const { name, description, website, location } = req.body;
  const current = await pool.query({
    text: `
      SELECT id, name, description, website, location
      FROM companies
      WHERE id = $1
    `,
    values: [id],
  });
  if (!current.rows.length) {
    return next(new ApiError(404, "Company not found"));
  }

  const existing = current.rows[0];
  const { rows } = await pool.query({
    text: `
      UPDATE companies
      SET name = $1,
          description = $2,
          website = $3,
          location = $4,
          updated_at = NOW()
      WHERE id = $5
      RETURNING id, name, description, website, location, created_by, created_at, updated_at
    `,
    values: [
      name ?? existing.name,
      description !== undefined ? description : existing.description,
      website !== undefined ? website : existing.website,
      location !== undefined ? location : existing.location,
      id,
    ],
  });

  return res.json({
    status: "success",
    data: {
      company: toCompanyResponse(rows[0]),
    },
  });
};

const deleteCompany = async (req, res, next) => {
  const { id } = req.params;
  const result = await pool.query({
    text: "DELETE FROM companies WHERE id = $1 RETURNING id",
    values: [id],
  });
  if (!result.rows.length) {
    return next(new ApiError(404, "Company not found"));
  }

  return res.json({
    status: "success",
    message: "Company deleted",
  });
};

module.exports = {
  listCompanies,
  getCompanyById,
  createCompany,
  updateCompany,
  deleteCompany,
};
