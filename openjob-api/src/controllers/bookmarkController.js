const pool = require('../config/database');
const { convertIdsToString, convertArrayIdsToString, isValidId } = require('../utils/helpers');
const { getCache, setCache, deleteCache } = require('../utils/cache');

const createBookmark = async (req, res, next) => {
  const { jobId } = req.params;
  if (!isValidId(jobId)) {
    return res.status(404).json({ status: 'failed', message: 'Bookmark not found' });
  }
  const userId = req.user.id;
  try {
    const existing = await pool.query(`SELECT id FROM bookmarks WHERE user_id = $1 AND job_id = $2`, [userId, jobId]);
    if (existing.rows.length > 0) {
      return res.status(400).json({ status: 'failed', message: 'Bookmark already exists' });
    }
    const result = await pool.query(
      `INSERT INTO bookmarks (user_id, job_id) VALUES ($1, $2) RETURNING id`,
      [userId, jobId]
    );
    await deleteCache(`bookmarks:user:${userId}`);
    res.status(201).json({ status: 'success', data: { id: result.rows[0].id.toString() } });
  } catch (error) { next(error); }
};

const getBookmarkById = async (req, res, next) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(404).json({ status: 'failed', message: 'Bookmark not found' });
  }
  try {
    const result = await pool.query(`SELECT * FROM bookmarks WHERE id = $1`, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ status: 'failed', message: 'Bookmark not found' });
    }
    const bookmark = convertIdsToString(result.rows[0]);
    res.json({ status: 'success', data: bookmark });
  } catch (error) { next(error); }
};

const deleteBookmark = async (req, res, next) => {
  const { jobId } = req.params;
  if (!isValidId(jobId)) {
    return res.status(404).json({ status: 'failed', message: 'Bookmark not found' });
  }
  const userId = req.user.id;
  try {
    await pool.query(`DELETE FROM bookmarks WHERE user_id = $1 AND job_id = $2`, [userId, jobId]);
    await deleteCache(`bookmarks:user:${userId}`);
    res.json({ status: 'success', message: 'Bookmark deleted' });
  } catch (error) { next(error); }
};

const getAllUserBookmarks = async (req, res, next) => {
  const userId = req.user.id;
  const cacheKey = `bookmarks:user:${userId}`;
  try {
    const cached = await getCache(cacheKey);
    if (cached) {
      res.setHeader('X-Data-Source', 'cache');
      return res.json({ status: 'success', data: { bookmarks: cached } });
    }
    const result = await pool.query(
      `SELECT 
        b.id, 
        b.user_id, 
        b.job_id, 
        b.created_at,
        j.title, 
        j.description, 
        j.job_type, 
        j.experience_level, 
        j.location_type, 
        j.location_city,
        j.salary_min, 
        j.salary_max, 
        j.is_salary_visible, 
        j.status, 
        j.created_at AS job_created_at,
        j.updated_at AS job_updated_at,
        c.name AS company_name,
        cat.name AS category_name
       FROM bookmarks b
       JOIN jobs j ON b.job_id = j.id
       JOIN companies c ON j.company_id = c.id
       JOIN categories cat ON j.category_id = cat.id
       WHERE b.user_id = $1
       ORDER BY b.created_at DESC`,
      [userId]
    );
    const bookmarks = convertArrayIdsToString(result.rows);
    await setCache(cacheKey, bookmarks);
    res.setHeader('X-Data-Source', 'database');
    res.json({ status: 'success', data: { bookmarks } });
  } catch (error) { next(error); }
};

module.exports = {
  createBookmark,
  getBookmarkById,
  deleteBookmark,
  getAllUserBookmarks,
};