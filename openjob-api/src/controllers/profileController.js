const pool = require('../config/database');
const { convertIdsToString, convertArrayIdsToString } = require('../utils/helpers');

const getProfile = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, role FROM users WHERE id = $1`,
      [req.user.id]
    );
    const user = convertIdsToString(result.rows[0]);
    res.json({ status: 'success', data: user });
  } catch (error) { next(error); }
};

const getMyApplications = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT 
        a.id, 
        a.user_id, 
        a.job_id, 
        a.status, 
        a.created_at, 
        a.updated_at,
        j.title, 
        j.description, 
        j.job_type, 
        j.experience_level, 
        j.location_city,
        j.salary_min, 
        j.salary_max,
        c.name AS company_name,
        cat.name AS category_name
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       JOIN companies c ON j.company_id = c.id
       JOIN categories cat ON j.category_id = cat.id
       WHERE a.user_id = $1
       ORDER BY a.created_at DESC`,
      [req.user.id]
    );
    const applications = convertArrayIdsToString(result.rows);
    res.json({ status: 'success', data: { applications } });
  } catch (error) {
    next(error);
  }
};

const getMyBookmarks = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT b.*, j.title, c.name as company_name 
       FROM bookmarks b
       JOIN jobs j ON b.job_id = j.id
       JOIN companies c ON j.company_id = c.id
       WHERE b.user_id = $1
       ORDER BY b.created_at DESC`,
      [req.user.id]
    );
    const bookmarks = convertArrayIdsToString(result.rows);
    res.json({ status: 'success', data: { bookmarks } });
  } catch (error) { next(error); }
};

module.exports = { getProfile, getMyApplications, getMyBookmarks };