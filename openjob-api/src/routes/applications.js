const router = require('express').Router();
const authenticate = require('../middlewares/auth');
const {
  createApplication,
  getAllApplications,
  getApplicationById,
  getApplicationsByUser,
  getApplicationsByJob,
  updateApplicationStatus,
  deleteApplication,
} = require('../controllers/applicationController');
const { applicationSchema, applicationUpdateSchema, validate } = require('../validations/schemas');

// Semua endpoint applications memerlukan autentikasi
router.use(authenticate);

router.post('/', validate(applicationSchema), createApplication);
router.get('/', getAllApplications);
router.get('/:id', getApplicationById);
router.get('/user/:userId', getApplicationsByUser);
router.get('/job/:jobId', getApplicationsByJob);
router.put('/:id', authenticate, validate(applicationUpdateSchema), updateApplicationStatus);
router.delete('/:id', deleteApplication);

module.exports = router;