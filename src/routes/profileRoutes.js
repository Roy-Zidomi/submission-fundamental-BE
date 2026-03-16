const express = require("express");
const auth = require("../middlewares/auth");
const { getProfile } = require("../controllers/usersController");
const { getMyApplications } = require("../controllers/applicationsController");
const { listMyBookmarks } = require("../controllers/bookmarksController");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();

router.use(auth);

router.get("/", asyncHandler(getProfile));
router.get("/applications", asyncHandler(getMyApplications));
router.get("/bookmarks", asyncHandler(listMyBookmarks));

module.exports = router;
