const pool = require('../config/database');
const { convertIdsToString, convertArrayIdsToString, isValidId } = require('../utils/helpers');
const fs = require('fs');
const path = require('path');

// GET /documents - public (koleksi Postman mengizinkan tanpa auth)
const getAllDocuments = async (req, res, next) => {
  try {
    const result = await pool.query(`SELECT * FROM documents ORDER BY created_at DESC`);
    res.json({ status: 'success', data: { documents: convertArrayIdsToString(result.rows) } });
  } catch (error) {
    next(error);
  }
};

// GET /documents/:id - untuk melihat/mendownload file PDF
const getDocumentById = async (req, res, next) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(404).json({ status: 'failed', message: 'Document not found' });
  }
  try {
    const result = await pool.query(`SELECT * FROM documents WHERE id = $1`, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ status: 'failed', message: 'Document not found' });
    }
    const doc = result.rows[0];
    // Set header untuk menampilkan PDF di browser
    res.setHeader('Content-Type', doc.mime_type);
    res.setHeader('Content-Disposition', `inline; filename="${doc.original_name}"`);
    res.sendFile(path.resolve(doc.file_path));
  } catch (error) {
    next(error);
  }
};

// POST /documents - upload file (harus login)
const uploadDocument = async (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({ status: 'failed', message: 'File is required' });
  }
  const { originalname, filename, path: filepath, size, mimetype } = req.file;
  try {
    const result = await pool.query(
      `INSERT INTO documents (user_id, original_name, file_name, file_path, file_size, mime_type)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [req.user.id, originalname, filename, filepath, size, mimetype]
    );
    res.status(201).json({
      status: 'success',
      data: {
        documentId: result.rows[0].id.toString(),
        filename: filename,
        originalName: originalname,
        size: size
      }
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /documents/:id - hapus file (harus login)
const deleteDocument = async (req, res, next) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(404).json({ status: 'failed', message: 'Document not found' });
  }
  try {
    // Pastikan dokumen milik user yang login
    const doc = await pool.query(`SELECT file_path FROM documents WHERE id = $1 AND user_id = $2`, [id, req.user.id]);
    if (doc.rows.length === 0) {
      return res.status(404).json({ status: 'failed', message: 'Document not found' });
    }
    // Hapus file fisik
    fs.unlinkSync(doc.rows[0].file_path);
    // Hapus record di database
    await pool.query(`DELETE FROM documents WHERE id = $1`, [id]);
    res.json({ status: 'success', message: 'Document deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllDocuments,
  getDocumentById,
  uploadDocument,
  deleteDocument
};