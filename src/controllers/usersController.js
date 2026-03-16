const { randomUUID } = require("crypto");
const pool = require("../db/pool");
const ApiError = require("../utils/apiError");
const { hashPassword } = require("../utils/password");

const toUserResponse = (row) => ({
  id: row.id,
  fullName: row.full_name,
  email: row.email,
  phone: row.phone,
  headline: row.headline,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const registerUser = async (req, res) => {
  const { fullName, email, password, phone, headline } = req.body;
  const passwordHash = await hashPassword(password);

  const query = {
    text: `
      INSERT INTO users (id, full_name, email, password_hash, phone, headline)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, full_name, email, phone, headline, created_at, updated_at
    `,
    values: [randomUUID(), fullName, email, passwordHash, phone || null, headline || null],
  };

  const { rows } = await pool.query(query);

  return res.status(201).json({
    status: "success",
    data: {
      user: toUserResponse(rows[0]),
    },
  });
};

const getUserById = async (req, res, next) => {
  const { id } = req.params;
  const query = {
    text: `
      SELECT id, full_name, email, phone, headline, created_at, updated_at
      FROM users
      WHERE id = $1
    `,
    values: [id],
  };
  const { rows } = await pool.query(query);
  if (!rows.length) {
    return next(new ApiError(404, "User not found"));
  }

  return res.json({
    status: "success",
    data: {
      user: toUserResponse(rows[0]),
    },
  });
};

const getProfile = async (req, res, next) => {
  const query = {
    text: `
      SELECT id, full_name, email, phone, headline, created_at, updated_at
      FROM users
      WHERE id = $1
    `,
    values: [req.auth.userId],
  };
  const { rows } = await pool.query(query);
  if (!rows.length) {
    return next(new ApiError(404, "User not found"));
  }

  return res.json({
    status: "success",
    data: {
      profile: toUserResponse(rows[0]),
    },
  });
};

module.exports = {
  registerUser,
  getUserById,
  getProfile,
};
