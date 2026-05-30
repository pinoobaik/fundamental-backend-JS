const router = require('express').Router();
const authenticate = require('../middlewares/auth');
const { login, refresh, logout } = require('../controllers/authController');
const { loginSchema, refreshTokenSchema, validate } = require('../validations/schemas');

router.post('/', validate(loginSchema), login);
router.put('/', validate(refreshTokenSchema), refresh);
router.delete('/', authenticate, validate(refreshTokenSchema), logout);

module.exports = router;