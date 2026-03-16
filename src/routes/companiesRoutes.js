const express = require("express");
const {
  listCompanies,
  getCompanyById,
  createCompany,
  updateCompany,
  deleteCompany,
} = require("../controllers/companiesController");
const auth = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const { companySchema, companyUpdateSchema } = require("../utils/validators");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();

router.get("/", asyncHandler(listCompanies));
router.get("/:id", asyncHandler(getCompanyById));
router.post("/", auth, validate(companySchema), asyncHandler(createCompany));
router.put("/:id", auth, validate(companyUpdateSchema), asyncHandler(updateCompany));
router.delete("/:id", auth, asyncHandler(deleteCompany));

module.exports = router;
