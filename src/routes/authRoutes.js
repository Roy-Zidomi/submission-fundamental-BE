const express = require("express");
const { login, refreshToken, logout } = require("../controllers/authController");
const validate = require("../middlewares/validate");
const auth = require("../middlewares/auth");
const { loginSchema, refreshTokenSchema } = require("../utils/validators");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();

router.post("/", validate(loginSchema), asyncHandler(login));
router.put("/", validate(refreshTokenSchema), asyncHandler(refreshToken));
router.delete("/", auth, asyncHandler(logout));

module.exports = router;
