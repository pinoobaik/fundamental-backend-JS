const router = require('express').Router();
const authenticate = require('../middlewares/auth');
const { getProfile, getMyApplications, getMyBookmarks } = require('../controllers/profileController');

router.use(authenticate);
router.get('/', getProfile);
router.get('/applications', getMyApplications);
router.get('/bookmarks', getMyBookmarks);

module.exports = router;