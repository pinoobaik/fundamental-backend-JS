const router = require('express').Router();
const authenticate = require('../middlewares/auth');
const {
  getAllCompanies,
  getCompanyById,
  createCompany,
  updateCompany,
  deleteCompany,
} = require('../controllers/companyController');
const { companySchema, companyUpdateSchema, validate } = require('../validations/schemas');

router.get('/', getAllCompanies);
router.get('/:id', getCompanyById);
router.post('/', authenticate, validate(companySchema), createCompany);
router.put('/:id', authenticate, validate(companyUpdateSchema), updateCompany);
router.delete('/:id', authenticate, deleteCompany);

module.exports = router;