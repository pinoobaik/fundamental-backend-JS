const pool = require('../config/database');
const { convertIdsToString, convertArrayIdsToString, isValidId } = require('../utils/helpers');

const getAllCategories = async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT id, name, created_at, updated_at
      FROM categories
      ORDER BY created_at DESC
    `);
    const categories = convertArrayIdsToString(result.rows);
    res.json({ status: 'success', data: { categories } });
  } catch (error) { next(error); }
};

const getCategoryById = async (req, res, next) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(404).json({ status: 'failed', message: 'Category not found' });
  }
  try {
    const result = await pool.query(`SELECT * FROM categories WHERE id = $1`, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ status: 'failed', message: 'Category not found' });
    }
    const category = convertIdsToString(result.rows[0]);
    res.json({ status: 'success', data: category });
  } catch (error) { next(error); }
};

const createCategory = async (req, res, next) => {
  const { name } = req.body;
  try {
    const result = await pool.query(`INSERT INTO categories (name) VALUES ($1) RETURNING id`, [name]);
    res.status(201).json({ status: 'success', data: { id: result.rows[0].id.toString() } });
  } catch (error) { next(error); }
};

const updateCategory = async (req, res, next) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(404).json({ status: 'failed', message: 'Category not found' });
  }
  const { name } = req.body;
  try {
    const result = await pool.query(`UPDATE categories SET name = COALESCE($1, name), updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING id`, [name, id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ status: 'failed', message: 'Category not found' });
    }
    res.json({ status: 'success', message: 'Category updated' });
  } catch (error) { next(error); }
};

const deleteCategory = async (req, res, next) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(404).json({ status: 'failed', message: 'Category not found' });
  }
  try {
    const result = await pool.query(`DELETE FROM categories WHERE id = $1 RETURNING id`, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ status: 'failed', message: 'Category not found' });
    }
    res.json({ status: 'success', message: 'Category deleted' });
  } catch (error) { next(error); }
};

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};