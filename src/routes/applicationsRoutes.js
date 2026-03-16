const express = require("express");
const {
  applyJob,
  listApplications,
  getApplicationById,
  getApplicationsByUser,
  getApplicationsByJob,
  updateApplication,
  deleteApplication,
} = require("../controllers/applicationsController");
const auth = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const {
  applyJobSchema,
  updateApplicationSchema,
} = require("../utils/validators");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();

router.use(auth);

router.post("/", validate(applyJobSchema), asyncHandler(applyJob));
router.get("/", asyncHandler(listApplications));
router.get("/:id", asyncHandler(getApplicationById));
router.get("/user/:userId", asyncHandler(getApplicationsByUser));
router.get("/job/:jobId", asyncHandler(getApplicationsByJob));
router.put("/:id", validate(updateApplicationSchema), asyncHandler(updateApplication));
router.delete("/:id", asyncHandler(deleteApplication));

module.exports = router;
