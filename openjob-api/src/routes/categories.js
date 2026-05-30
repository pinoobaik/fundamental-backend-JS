const router = require('express').Router();
const authenticate = require('../middlewares/auth');
const {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');
const { categorySchema, categoryUpdateSchema, validate } = require('../validations/schemas');

router.get('/', getAllCategories);
router.get('/:id', getCategoryById);
router.post('/', authenticate, validate(categorySchema), createCategory);
router.put('/:id', authenticate, validate(categoryUpdateSchema), updateCategory);
router.delete('/:id', authenticate, deleteCategory);

module.exports = router;