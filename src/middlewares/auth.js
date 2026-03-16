const ApiError = require("../utils/apiError");
const { verifyAccessToken } = require("../utils/tokens");

const auth = (req, _res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return next(new ApiError(401, "Missing authentication"));
  }

  const [prefix, token] = authHeader.split(" ");
  if (prefix !== "Bearer" || !token) {
    return next(new ApiError(401, "Invalid authentication header"));
  }

  try {
    const payload = verifyAccessToken(token);
    req.auth = { userId: payload.id };
    return next();
  } catch (_error) {
    return next(new ApiError(401, "Invalid access token"));
  }
};

module.exports = auth;
