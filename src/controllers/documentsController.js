const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");
const pool = require("../db/pool");
const ApiError = require("../utils/apiError");

const toDocumentResponse = (row) => ({
  id: row.id,
  userId: row.user_id,
  fileName: row.file_name,
  originalName: row.original_name,
  mimeType: row.mime_type,
  fileSize: row.file_size,
  storagePath: row.storage_path,
  createdAt: row.created_at,
});

const getAllDocuments = async (_req, res) => {
  const { rows } = await pool.query({
    text: `
      SELECT id, user_id, file_name, original_name, mime_type, file_size, storage_path, created_at
      FROM documents
      ORDER BY created_at DESC
    `,
  });

  return res.json({
    status: "success",
    data: {
      documents: rows.map(toDocumentResponse),
    },
  });
};

const getDocumentById = async (req, res, next) => {
  const { id } = req.params;
  const { rows } = await pool.query({
    text: `
      SELECT id, user_id, file_name, original_name, mime_type, file_size, storage_path, created_at
      FROM documents
      WHERE id = $1
    `,
    values: [id],
  });
  if (!rows.length) {
    return next(new ApiError(404, "Document not found"));
  }

  return res.json({
    status: "success",
    data: {
      document: toDocumentResponse(rows[0]),
    },
  });
};

const uploadDocument = async (req, res, next) => {
  if (!req.file) {
    return next(new ApiError(400, "document file is required"));
  }

  const { filename, originalname, mimetype, size, path: filePath } = req.file;
  const { rows } = await pool.query({
    text: `
      INSERT INTO documents (
        id, user_id, file_name, original_name, mime_type, file_size, storage_path
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id, user_id, file_name, original_name, mime_type, file_size, storage_path, created_at
    `,
    values: [
      randomUUID(),
      req.auth.userId,
      filename,
      originalname,
      mimetype,
      size,
      filePath.replace(/\\/g, "/"),
    ],
  });

  return res.status(201).json({
    status: "success",
    data: {
      document: toDocumentResponse(rows[0]),
    },
  });
};

const deleteDocument = async (req, res, next) => {
  const { id } = req.params;
  const result = await pool.query({
    text: `
      DELETE FROM documents
      WHERE id = $1 AND user_id = $2
      RETURNING storage_path
    `,
    values: [id, req.auth.userId],
  });
  if (!result.rows.length) {
    return next(new ApiError(404, "Document not found"));
  }

  const storagePath = path.resolve(process.cwd(), result.rows[0].storage_path);
  if (fs.existsSync(storagePath)) {
    fs.unlinkSync(storagePath);
  }

  return res.json({
    status: "success",
    message: "Document deleted",
  });
};

module.exports = {
  getAllDocuments,
  getDocumentById,
  uploadDocument,
  deleteDocument,
};
