const express = require("express");
const {
  listJobs,
  getJobById,
  listJobsByCompany,
  listJobsByCategory,
  createJob,
  updateJob,
  deleteJob,
} = require("../controllers/jobsController");
const {
  createBookmark,
  getBookmarkDetail,
  deleteBookmarkByUserAndJob,
} = require("../controllers/bookmarksController");
const auth = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const { jobSchema, jobUpdateSchema } = require("../utils/validators");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();

router.get("/", asyncHandler(listJobs));
router.get("/company/:companyId", asyncHandler(listJobsByCompany));
router.get("/category/:categoryId", asyncHandler(listJobsByCategory));
router.get("/:id", asyncHandler(getJobById));

router.post("/", auth, validate(jobSchema), asyncHandler(createJob));
router.put("/:id", auth, validate(jobUpdateSchema), asyncHandler(updateJob));
router.delete("/:id", auth, asyncHandler(deleteJob));

router.post("/:jobId/bookmark", auth, asyncHandler(createBookmark));
router.get("/:jobId/bookmark/:id", auth, asyncHandler(getBookmarkDetail));
router.delete("/:jobId/bookmark", auth, asyncHandler(deleteBookmarkByUserAndJob));

module.exports = router;
