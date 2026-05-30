const router = require('express').Router();
const { register, getUserById } = require('../controllers/userController');
const { userRegisterSchema, validate } = require('../validations/schemas');

router.post('/', validate(userRegisterSchema), register);
router.get('/:id', getUserById);

module.exports = router;