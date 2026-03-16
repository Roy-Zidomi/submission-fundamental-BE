const pool = require("../db/pool");
const ApiError = require("../utils/apiError");
const { comparePassword } = require("../utils/password");
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} = require("../utils/tokens");

const login = async (req, res, next) => {
  const { email, password } = req.body;
  const query = {
    text: "SELECT id, password_hash FROM users WHERE email = $1",
    values: [email],
  };

  const { rows } = await pool.query(query);
  if (!rows.length) {
    return next(new ApiError(401, "Invalid email or password"));
  }

  const user = rows[0];
  const isValid = await comparePassword(password, user.password_hash);
  if (!isValid) {
    return next(new ApiError(401, "Invalid email or password"));
  }

  const payload = { id: user.id };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  await pool.query({
    text: "INSERT INTO authentications (token) VALUES ($1)",
    values: [refreshToken],
  });

  return res.status(201).json({
    status: "success",
    data: {
      accessToken,
      refreshToken,
    },
  });
};

const refreshToken = async (req, res, next) => {
  const { refreshToken: token } = req.body;

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch (_error) {
    return next(new ApiError(401, "Invalid refresh token"));
  }

  const { rows } = await pool.query({
    text: "SELECT token FROM authentications WHERE token = $1",
    values: [token],
  });

  if (!rows.length) {
    return next(new ApiError(401, "Refresh token is not registered"));
  }

  const accessToken = generateAccessToken({ id: payload.id });
  return res.json({
    status: "success",
    data: {
      accessToken,
    },
  });
};

const logout = async (req, res, next) => {
  const token =
    req.body?.refreshToken ||
    req.headers["x-refresh-token"] ||
    req.headers["refresh-token"];

  if (!token) {
    return next(new ApiError(400, "refreshToken is required"));
  }

  const result = await pool.query({
    text: "DELETE FROM authentications WHERE token = $1 RETURNING token",
    values: [token],
  });

  if (!result.rows.length) {
    return next(new ApiError(400, "Refresh token not found"));
  }

  return res.json({
    status: "success",
    message: "Logout success",
  });
};

module.exports = {
  login,
  refreshToken,
  logout,
};
