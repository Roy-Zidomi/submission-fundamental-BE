const express = require("express");
const {
  listCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/categoriesController");
const auth = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const {
  categorySchema,
  categoryUpdateSchema,
} = require("../utils/validators");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();

router.get("/", asyncHandler(listCategories));
router.get("/:id", asyncHandler(getCategoryById));
router.post("/", auth, validate(categorySchema), asyncHandler(createCategory));
router.put("/:id", auth, validate(categoryUpdateSchema), asyncHandler(updateCategory));
router.delete("/:id", auth, asyncHandler(deleteCategory));

module.exports = router;
