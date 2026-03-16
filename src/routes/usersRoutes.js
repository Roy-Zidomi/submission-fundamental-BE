const express = require("express");
const { registerUser, getUserById } = require("../controllers/usersController");
const validate = require("../middlewares/validate");
const { registerSchema } = require("../utils/validators");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();

router.post("/", validate(registerSchema), asyncHandler(registerUser));
router.get("/:id", asyncHandler(getUserById));

module.exports = router;
