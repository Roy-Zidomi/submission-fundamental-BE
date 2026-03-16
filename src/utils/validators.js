const Joi = require("joi");

const registerSchema = Joi.object({
  fullName: Joi.string().min(3).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  phone: Joi.string().max(30).allow("", null),
  headline: Joi.string().max(200).allow("", null),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required(),
});

const companySchema = Joi.object({
  name: Joi.string().min(2).max(120).required(),
  description: Joi.string().allow("", null),
  website: Joi.string().uri().allow("", null),
  location: Joi.string().max(120).allow("", null),
});

const companyUpdateSchema = Joi.object({
  name: Joi.string().min(2).max(120),
  description: Joi.string().allow("", null),
  website: Joi.string().uri().allow("", null),
  location: Joi.string().max(120).allow("", null),
}).min(1);

const categorySchema = Joi.object({
  name: Joi.string().min(2).max(80).required(),
  description: Joi.string().allow("", null),
});

const categoryUpdateSchema = Joi.object({
  name: Joi.string().min(2).max(80),
  description: Joi.string().allow("", null),
}).min(1);

const jobSchema = Joi.object({
  title: Joi.string().min(3).max(150).required(),
  description: Joi.string().required(),
  companyId: Joi.string().required(),
  categoryId: Joi.string().required(),
  location: Joi.string().max(120).allow("", null),
  employmentType: Joi.string()
    .valid("full-time", "part-time", "contract", "internship", "freelance")
    .default("full-time"),
  salaryMin: Joi.number().integer().min(0).allow(null),
  salaryMax: Joi.number().integer().min(0).allow(null),
  isActive: Joi.boolean().default(true),
});

const jobUpdateSchema = Joi.object({
  title: Joi.string().min(3).max(150),
  description: Joi.string(),
  companyId: Joi.string(),
  categoryId: Joi.string(),
  location: Joi.string().max(120).allow("", null),
  employmentType: Joi.string().valid(
    "full-time",
    "part-time",
    "contract",
    "internship",
    "freelance"
  ),
  salaryMin: Joi.number().integer().min(0).allow(null),
  salaryMax: Joi.number().integer().min(0).allow(null),
  isActive: Joi.boolean(),
}).min(1);

const applyJobSchema = Joi.object({
  jobId: Joi.string().required(),
  coverLetter: Joi.string().allow("", null),
});

const updateApplicationSchema = Joi.object({
  status: Joi.string()
    .valid("pending", "reviewed", "interview", "accepted", "rejected")
    .required(),
  coverLetter: Joi.string().allow("", null),
});

module.exports = {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  companySchema,
  companyUpdateSchema,
  categorySchema,
  categoryUpdateSchema,
  jobSchema,
  jobUpdateSchema,
  applyJobSchema,
  updateApplicationSchema,
};
