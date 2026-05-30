const pool = require('../config/database');
const { convertIdsToString, convertArrayIdsToString, isValidId } = require('../utils/helpers');
const { getCache, setCache, deleteCache } = require('../utils/cache');

const getAllCompanies = async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT id, name, location, description, created_at, updated_at
      FROM companies
      ORDER BY created_at DESC
    `);
    const companies = convertArrayIdsToString(result.rows);
    res.json({ status: 'success', data: { companies } });
  } catch (error) { next(error); }
};

const getCompanyById = async (req, res, next) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(404).json({ status: 'failed', message: 'Company not found' });
  }
  const cacheKey = `company:${id}`;
  try {
    const cached = await getCache(cacheKey);
    if (cached) {
      res.setHeader('X-Data-Source', 'cache');
      return res.json({ status: 'success', data: cached });
    }
    const result = await pool.query(`SELECT * FROM companies WHERE id = $1`, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ status: 'failed', message: 'Company not found' });
    }
    const company = convertIdsToString(result.rows[0]);
    await setCache(cacheKey, company);
    res.setHeader('X-Data-Source', 'database');
    res.json({ status: 'success', data: company });
  } catch (error) { next(error); }
};

const createCompany = async (req, res, next) => {
  const { name, location, description } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO companies (name, location, description, user_id) VALUES ($1, $2, $3, $4) RETURNING id`,
      [name, location, description, req.user.id]
    );
    // Hapus cache untuk company baru (untuk memastikan kosong)
    await deleteCache(`company:${result.rows[0].id}`);
    res.status(201).json({ status: 'success', data: { id: result.rows[0].id.toString() } });
  } catch (error) { next(error); }
};

const updateCompany = async (req, res, next) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(404).json({ status: 'failed', message: 'Company not found' });
  }
  const { name, location, description } = req.body;
  try {
    const result = await pool.query(
      `UPDATE companies SET name = COALESCE($1, name), location = COALESCE($2, location), description = COALESCE($3, description), updated_at = CURRENT_TIMESTAMP WHERE id = $4 RETURNING id`,
      [name, location, description, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ status: 'failed', message: 'Company not found' });
    }
    await deleteCache(`company:${id}`);
    res.json({ status: 'success', message: 'Company updated' });
  } catch (error) { next(error); }
};

const deleteCompany = async (req, res, next) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(404).json({ status: 'failed', message: 'Company not found' });
  }
  try {
    const result = await pool.query(`DELETE FROM companies WHERE id = $1 RETURNING id`, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ status: 'failed', message: 'Company not found' });
    }
    await deleteCache(`company:${id}`);
    res.json({ status: 'success', message: 'Company deleted' });
  } catch (error) { next(error); }
};

module.exports = {
  getAllCompanies,
  getCompanyById,
  createCompany,
  updateCompany,
  deleteCompany,
};