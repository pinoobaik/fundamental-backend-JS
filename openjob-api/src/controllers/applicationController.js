const pool = require('../config/database');
const { convertIdsToString, convertArrayIdsToString, isValidId } = require('../utils/helpers');
const { getCache, setCache, deleteCache } = require('../utils/cache');
const { getChannel } = require('../config/rabbitmq');

// Helper untuk invalidasi list cache applications
const invalidateApplicationLists = async (userId, jobId) => {
  if (userId) await deleteCache(`applications:user:${userId}`);
  if (jobId) await deleteCache(`applications:job:${jobId}`);
};

const createApplication = async (req, res, next) => {
  const { user_id, job_id, status } = req.body;
  try {
    // Cek apakah sudah ada lamaran untuk user dan job yang sama
    const duplicateCheck = await pool.query(
      `SELECT id FROM applications WHERE user_id = $1 AND job_id = $2`,
      [user_id, job_id]
    );
    if (duplicateCheck.rows.length > 0) {
      return res.status(400).json({
        status: 'failed',
        message: 'You have already applied for this job'
      });
    }

    // Jika belum ada, lanjutkan insert
    const result = await pool.query(
      `INSERT INTO applications (user_id, job_id, status) VALUES ($1, $2, $3) RETURNING id`,
      [user_id, job_id, status || 'pending']
    );
    const applicationId = result.rows[0].id;
    await deleteCache(`application:${applicationId}`);

    // Response lengkap sesuai harapan test
    res.status(201).json({
      status: 'success',
      data: {
        id: applicationId.toString(),
        user_id: user_id.toString(),
        job_id: job_id.toString(),
        status: status || 'pending'
      }
    });

    // Kirim ke RabbitMQ (jika sudah diimplementasikan)
    try {
      const channel = getChannel();
      if (channel) {
        channel.sendToQueue('application_notifications', Buffer.from(applicationId.toString()), { persistent: true });
      }
    } catch (err) { console.error('RabbitMQ publish failed:', err); }

    // Invalidasi cache list (jika sudah diimplementasikan)
    await deleteCache(`applications:user:${user_id}`);
    await deleteCache(`applications:job:${job_id}`);

  } catch (error) {
    next(error);
  }
};

const getAllApplications = async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT 
        a.id, 
        a.user_id, 
        a.job_id, 
        a.status, 
        a.created_at, 
        a.updated_at,
        j.title, 
        j.job_type, 
        j.experience_level, 
        j.location_city,
        c.name AS company_name,
        cat.name AS category_name,
        j.salary_min
      FROM applications a
      JOIN jobs j ON a.job_id = j.id
      JOIN companies c ON j.company_id = c.id
      JOIN categories cat ON j.category_id = cat.id
      ORDER BY a.created_at DESC
    `);
    const applications = convertArrayIdsToString(result.rows);
    res.json({ status: 'success', data: { applications } });
  } catch (error) { next(error); }
};

const getApplicationById = async (req, res, next) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(404).json({ status: 'failed', message: 'Application not found' });
  }
  const cacheKey = `application:${id}`;
  try {
    const cached = await getCache(cacheKey);
    if (cached) {
      res.setHeader('X-Data-Source', 'cache');
      return res.json({ status: 'success', data: cached });
    }
    const result = await pool.query(`SELECT * FROM applications WHERE id = $1`, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ status: 'failed', message: 'Application not found' });
    }
    const app = convertIdsToString(result.rows[0]);
    await setCache(cacheKey, app);
    res.setHeader('X-Data-Source', 'database');
    res.json({ status: 'success', data: app });
  } catch (error) { next(error); }
};

const getApplicationsByUser = async (req, res, next) => {
  const { userId } = req.params;
  if (!isValidId(userId)) {
    return res.status(200).json({ status: 'success', data: { applications: [] } });
  }
  const cacheKey = `applications:user:${userId}`;
  try {
    const cached = await getCache(cacheKey);
    if (cached) {
      res.setHeader('X-Data-Source', 'cache');
      return res.json({ status: 'success', data: { applications: cached } });
    }
    const result = await pool.query(`SELECT * FROM applications WHERE user_id = $1 ORDER BY created_at DESC`, [userId]);
    const applications = convertArrayIdsToString(result.rows);
    await setCache(cacheKey, applications);
    res.setHeader('X-Data-Source', 'database');
    res.json({ status: 'success', data: { applications } });
  } catch (error) { next(error); }
};

const getApplicationsByJob = async (req, res, next) => {
  const { jobId } = req.params;
  if (!isValidId(jobId)) {
    return res.status(200).json({ status: 'success', data: { applications: [] } });
  }
  const cacheKey = `applications:job:${jobId}`;
  try {
    const cached = await getCache(cacheKey);
    if (cached) {
      res.setHeader('X-Data-Source', 'cache');
      return res.json({ status: 'success', data: { applications: cached } });
    }
    const result = await pool.query(`SELECT * FROM applications WHERE job_id = $1 ORDER BY created_at DESC`, [jobId]);
    const applications = convertArrayIdsToString(result.rows);
    await setCache(cacheKey, applications);
    res.setHeader('X-Data-Source', 'database');
    res.json({ status: 'success', data: { applications } });
  } catch (error) { next(error); }
};

const updateApplicationStatus = async (req, res, next) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(404).json({ status: 'failed', message: 'Application not found' });
  }
  const { status } = req.body;
  try {
    // Ambil user_id dan job_id sebelum update untuk invalidasi
    const oldApp = await pool.query(`SELECT user_id, job_id FROM applications WHERE id = $1`, [id]);
    if (oldApp.rows.length === 0) {
      return res.status(404).json({ status: 'failed', message: 'Application not found' });
    }
    await pool.query(`UPDATE applications SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`, [status, id]);
    
    await deleteCache(`application:${id}`);
    await invalidateApplicationLists(oldApp.rows[0].user_id, oldApp.rows[0].job_id);
    
    res.json({ status: 'success', message: 'Application status updated' });
  } catch (error) { next(error); }
};

const deleteApplication = async (req, res, next) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(404).json({ status: 'failed', message: 'Application not found' });
  }
  try {
    const app = await pool.query(`SELECT user_id, job_id FROM applications WHERE id = $1`, [id]);
    if (app.rows.length === 0) {
      return res.status(404).json({ status: 'failed', message: 'Application not found' });
    }
    await pool.query(`DELETE FROM applications WHERE id = $1`, [id]);
    await deleteCache(`application:${id}`);
    await invalidateApplicationLists(app.rows[0].user_id, app.rows[0].job_id);
    res.json({ status: 'success', message: 'Application deleted' });
  } catch (error) { next(error); }
};

module.exports = {
  createApplication,
  getAllApplications,
  getApplicationById,
  getApplicationsByUser,
  getApplicationsByJob,
  updateApplicationStatus,
  deleteApplication,
};