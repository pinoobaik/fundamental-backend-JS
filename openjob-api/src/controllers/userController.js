const pool = require('../config/database');
const bcrypt = require('bcrypt');
const { convertIdsToString, isValidId } = require('../utils/helpers');
const { getCache, setCache, deleteCache } = require('../utils/cache');

const register = async (req, res, next) => {
  const { name, email, password, role } = req.body;
  try {
    const hashed = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id`,
      [name, email, hashed, role || 'user']
    );
    const newUserId = result.rows[0].id; 
    await deleteCache(`user:${newUserId}`); 
    res.status(201).json({ status: 'success', data: { id: newUserId.toString() } });
  } catch (error) {
    if (error.constraint === 'users_email_unique') {
      return res.status(400).json({ status: 'failed', message: 'Email already exists' });
    }
    next(error);
  }
};

const getUserById = async (req, res, next) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(404).json({ status: 'failed', message: 'User not found' });
  }
  const cacheKey = `user:${id}`;
  try {
    const cached = await getCache(cacheKey);
    if (cached) {
      res.setHeader('X-Data-Source', 'cache');
      return res.json({ status: 'success', data: cached });
    }
    const result = await pool.query(`SELECT id, name, email, role FROM users WHERE id = $1`, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ status: 'failed', message: 'User not found' });
    }
    const user = convertIdsToString(result.rows[0]);
    await setCache(cacheKey, user);
    res.setHeader('X-Data-Source', 'database');
    res.json({ status: 'success', data: user });
  } catch (error) { next(error); }
};

module.exports = { register, getUserById };