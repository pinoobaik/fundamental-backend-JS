const pool = require('../config/database');
const { convertIdsToString, convertArrayIdsToString, isValidId } = require('../utils/helpers');

const getAllJobs = async (req, res, next) => {
  const { title, 'company-name': companyName } = req.query;
  const needExtraFields = title || companyName; // tambahkan extra field hanya jika ada pencarian

  let selectFields = `
    j.id, j.company_id, j.category_id, j.title, j.description, 
    j.job_type, j.experience_level, j.location_type, j.location_city,
    j.salary_min, j.salary_max, j.is_salary_visible, j.status
  `;
  if (needExtraFields) {
    selectFields += `, c.name as company_name, cat.name as category_name`;
  }

  let query = `
    SELECT ${selectFields}
    FROM jobs j
    JOIN companies c ON j.company_id = c.id
    JOIN categories cat ON j.category_id = cat.id
    WHERE 1=1
  `;
  const values = [];
  let idx = 1;
  if (title) {
    query += ` AND j.title ILIKE $${idx}`;
    values.push(`%${title}%`);
    idx++;
  }
  if (companyName) {
    query += ` AND c.name ILIKE $${idx}`;
    values.push(`%${companyName}%`);
  }
  query += ` ORDER BY j.created_at DESC`;

  try {
    const result = await pool.query(query, values);
    const jobs = convertArrayIdsToString(result.rows);
    res.json({ status: 'success', data: { jobs } });
  } catch (error) {
    next(error);
  }
};

const getJobById = async (req, res, next) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(404).json({ status: 'failed', message: 'Job not found' });
  }
  try {
    const result = await pool.query(
      `SELECT j.*, c.name as company_name, cat.name as category_name
       FROM jobs j
       JOIN companies c ON j.company_id = c.id
       JOIN categories cat ON j.category_id = cat.id
       WHERE j.id = $1`,
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ status: 'failed', message: 'Job not found' });
    }
    const job = convertIdsToString(result.rows[0]);
    res.json({ status: 'success', data: job });
  } catch (error) { next(error); }
};

const getJobsByCompany = async (req, res, next) => {
  const { companyId } = req.params;
  // Jika companyId tidak valid (bukan angka), kembalikan array kosong dengan status 200
  if (!isValidId(companyId)) {
    return res.status(200).json({ status: 'success', data: { jobs: [] } });
  }
  try {
    const result = await pool.query(
      `SELECT j.*, c.name as company_name, cat.name as category_name
       FROM jobs j
       JOIN companies c ON j.company_id = c.id
       JOIN categories cat ON j.category_id = cat.id
       WHERE j.company_id = $1
       ORDER BY j.created_at DESC`,
      [companyId]
    );
    const jobs = convertArrayIdsToString(result.rows);
    res.json({ status: 'success', data: { jobs } });
  } catch (error) { next(error); }
};

const getJobsByCategory = async (req, res, next) => {
  const { categoryId } = req.params;
  if (!isValidId(categoryId)) {
    return res.status(200).json({ status: 'success', data: { jobs: [] } });
  }
  try {
    const result = await pool.query(
      `SELECT j.*, c.name as company_name, cat.name as category_name
       FROM jobs j
       JOIN companies c ON j.company_id = c.id
       JOIN categories cat ON j.category_id = cat.id
       WHERE j.category_id = $1
       ORDER BY j.created_at DESC`,
      [categoryId]
    );
    const jobs = convertArrayIdsToString(result.rows);
    res.json({ status: 'success', data: { jobs } });
  } catch (error) { next(error); }
};

const createJob = async (req, res, next) => {
  const {
    company_id, category_id, title, description, job_type, experience_level,
    location_type, location_city, salary_min, salary_max, is_salary_visible, status
  } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO jobs (company_id, category_id, title, description, job_type, experience_level, location_type, location_city, salary_min, salary_max, is_salary_visible, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING id`,
      [company_id, category_id, title, description, job_type, experience_level, location_type, location_city, salary_min, salary_max, is_salary_visible || false, status || 'open']
    );
    res.status(201).json({ status: 'success', data: { id: result.rows[0].id.toString() } });
  } catch (error) { next(error); }
};

const updateJob = async (req, res, next) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(404).json({ status: 'failed', message: 'Job not found' });
  }
  const fields = req.body;
  const setClause = Object.keys(fields).map((key, idx) => `${key} = $${idx+1}`).join(', ');
  const values = Object.values(fields);
  values.push(id);
  try {
    await pool.query(`UPDATE jobs SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = $${values.length}`, values);
    res.json({ status: 'success', message: 'Job updated' });
  } catch (error) { next(error); }
};

const deleteJob = async (req, res, next) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(404).json({ status: 'failed', message: 'Job not found' });
  }
  try {
    const result = await pool.query(`DELETE FROM jobs WHERE id = $1 RETURNING id`, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ status: 'failed', message: 'Job not found' });
    }
    res.json({ status: 'success', message: 'Job deleted' });
  } catch (error) { next(error); }
};

module.exports = {
  getAllJobs,
  getJobById,
  getJobsByCompany,
  getJobsByCategory,
  createJob,
  updateJob,
  deleteJob,
};