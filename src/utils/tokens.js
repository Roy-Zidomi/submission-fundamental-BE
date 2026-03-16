const jwt = require("jsonwebtoken");
const { jwt: jwtConfig } = require("../config/env");

const generateAccessToken = (payload) =>
  jwt.sign(payload, jwtConfig.accessTokenKey, { expiresIn: "3h" });

const generateRefreshToken = (payload) =>
  jwt.sign(payload, jwtConfig.refreshTokenKey);

const verifyAccessToken = (token) =>
  jwt.verify(token, jwtConfig.accessTokenKey);

const verifyRefreshToken = (token) =>
  jwt.verify(token, jwtConfig.refreshTokenKey);

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
};
