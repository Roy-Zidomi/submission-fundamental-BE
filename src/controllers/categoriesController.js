const { randomUUID } = require("crypto");
const pool = require("../db/pool");
const ApiError = require("../utils/apiError");

const toCategoryResponse = (row) => ({
  id: row.id,
  name: row.name,
  description: row.description,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const listCategories = async (_req, res) => {
  const { rows } = await pool.query({
    text: `
      SELECT id, name, description, created_at, updated_at
      FROM categories
      ORDER BY name ASC
    `,
  });

  return res.json({
    status: "success",
    data: {
      categories: rows.map(toCategoryResponse),
    },
  });
};

const getCategoryById = async (req, res, next) => {
  const { id } = req.params;
  const { rows } = await pool.query({
    text: `
      SELECT id, name, description, created_at, updated_at
      FROM categories
      WHERE id = $1
    `,
    values: [id],
  });
  if (!rows.length) {
    return next(new ApiError(404, "Category not found"));
  }

  return res.json({
    status: "success",
    data: {
      category: toCategoryResponse(rows[0]),
    },
  });
};

const createCategory = async (req, res) => {
  const { name, description } = req.body;
  const { rows } = await pool.query({
    text: `
      INSERT INTO categories (id, name, description)
      VALUES ($1, $2, $3)
      RETURNING id, name, description, created_at, updated_at
    `,
    values: [randomUUID(), name, description || null],
  });
  return res.status(201).json({
    status: "success",
    data: {
      category: toCategoryResponse(rows[0]),
    },
  });
};

const updateCategory = async (req, res, next) => {
  const { id } = req.params;
  const { name, description } = req.body;
  const current = await pool.query({
    text: `
      SELECT id, name, description
      FROM categories
      WHERE id = $1
    `,
    values: [id],
  });
  if (!current.rows.length) {
    return next(new ApiError(404, "Category not found"));
  }
  const existing = current.rows[0];

  const { rows } = await pool.query({
    text: `
      UPDATE categories
      SET name = $1,
          description = $2,
          updated_at = NOW()
      WHERE id = $3
      RETURNING id, name, description, created_at, updated_at
    `,
    values: [
      name ?? existing.name,
      description !== undefined ? description : existing.description,
      id,
    ],
  });

  return res.json({
    status: "success",
    data: {
      category: toCategoryResponse(rows[0]),
    },
  });
};

const deleteCategory = async (req, res, next) => {
  const { id } = req.params;
  const result = await pool.query({
    text: "DELETE FROM categories WHERE id = $1 RETURNING id",
    values: [id],
  });
  if (!result.rows.length) {
    return next(new ApiError(404, "Category not found"));
  }

  return res.json({
    status: "success",
    message: "Category deleted",
  });
};

module.exports = {
  listCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
