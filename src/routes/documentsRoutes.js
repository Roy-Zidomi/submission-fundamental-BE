const express = require("express");
const {
  getAllDocuments,
  getDocumentById,
  uploadDocument,
  deleteDocument,
} = require("../controllers/documentsController");
const auth = require("../middlewares/auth");
const upload = require("../middlewares/upload");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();

router.get("/", asyncHandler(getAllDocuments));
router.get("/:id", asyncHandler(getDocumentById));
router.post("/", auth, upload.single("document"), asyncHandler(uploadDocument));
router.delete("/:id", auth, asyncHandler(deleteDocument));

module.exports = router;
