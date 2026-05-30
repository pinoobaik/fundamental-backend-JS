const router = require('express').Router();
const authenticate = require('../middlewares/auth');
const { getAllUserBookmarks } = require('../controllers/bookmarkController');

router.use(authenticate);
router.get('/', getAllUserBookmarks);

module.exports = router;