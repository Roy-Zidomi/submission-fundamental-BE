const express = require("express");
const { listMyBookmarks } = require("../controllers/bookmarksController");
const auth = require("../middlewares/auth");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();

router.get("/", auth, asyncHandler(listMyBookmarks));

module.exports = router;
