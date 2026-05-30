const router = require('express').Router();
const { createBookmark, getBookmarkById, deleteBookmark } = require('../controllers/bookmarkController');
const authenticate = require('../middlewares/auth');
const {
  getAllJobs,
  getJobById,
  getJobsByCompany,
  getJobsByCategory,
  createJob,
  updateJob,
  deleteJob,
} = require('../controllers/jobController');
const { jobSchema, jobUpdateSchema, validate } = require('../validations/schemas');

// Public routes
router.get('/', getAllJobs);
router.get('/:id', getJobById);
router.get('/company/:companyId', getJobsByCompany);
router.get('/category/:categoryId', getJobsByCategory);

// Protected routes
router.post('/', authenticate, validate(jobSchema), createJob);
router.put('/:id', authenticate, validate(jobUpdateSchema), updateJob);
router.delete('/:id', authenticate, deleteJob);

// Bookmark endpoints (berada di bawah /jobs)
router.post('/:jobId/bookmark', authenticate, createBookmark);
router.get('/:jobId/bookmark/:id', authenticate, getBookmarkById);
router.delete('/:jobId/bookmark', authenticate, deleteBookmark);

module.exports = router;