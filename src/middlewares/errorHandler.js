const ApiError = require("../utils/apiError");

const notFoundHandler = (_req, _res, next) => {
  next(new ApiError(404, "Route not found"));
};

const errorHandler = (error, _req, res, _next) => {
  if (error.code === "23505") {
    return res.status(409).json({
      status: "fail",
      message: "Unique constraint violation",
    });
  }

  if (error.code === "23503") {
    return res.status(400).json({
      status: "fail",
      message: "Invalid relational reference",
    });
  }

  if (error.code === "22P02") {
    return res.status(400).json({
      status: "fail",
      message: "Invalid input format",
    });
  }

  if (error instanceof ApiError) {
    return res.status(error.statusCode).json({
      status: "fail",
      message: error.message,
    });
  }

  return res.status(500).json({
    status: "error",
    message: "Internal server error",
  });
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
