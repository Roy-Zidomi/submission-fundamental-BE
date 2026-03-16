const ApiError = require("../utils/apiError");

const validate = (schema, source = "body") => (req, _res, next) => {
  const { error, value } = schema.validate(req[source], {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    const message = error.details.map((detail) => detail.message).join(", ");
    return next(new ApiError(400, message));
  }

  req[source] = value;
  return next();
};

module.exports = validate;
