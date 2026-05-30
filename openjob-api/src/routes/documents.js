const router = require('express').Router();
const authenticate = require('../middlewares/auth');
const upload = require('../middlewares/upload');
const {
  getAllDocuments,
  getDocumentById,
  uploadDocument,
  deleteDocument
} = require('../controllers/documentController');

// Public routes (sesuai koleksi Postman)
router.get('/', getAllDocuments);
router.get('/:id', getDocumentById);

// Protected routes
router.post('/', authenticate, upload.single('document'), uploadDocument);
router.delete('/:id', authenticate, deleteDocument);

module.exports = router;