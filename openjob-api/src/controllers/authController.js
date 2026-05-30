const pool = require('../config/database');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const login = async (req, res, next) => {
  const { email, password } = req.body;
  try {
    const userResult = await pool.query(`SELECT * FROM users WHERE email = $1`, [email]);
    if (userResult.rows.length === 0) {
      return res.status(401).json({ status: 'failed', message: 'Invalid credentials' });
    }
    const user = userResult.rows[0];
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ status: 'failed', message: 'Invalid credentials' });
    }
    const payload = { id: user.id, email: user.email, role: user.role };
    const accessToken = jwt.sign(payload, process.env.ACCESS_TOKEN_KEY, { expiresIn: '3h' });
    const refreshToken = jwt.sign(payload, process.env.REFRESH_TOKEN_KEY);
    // Simpan refresh token ke database
    await pool.query(`INSERT INTO authentications (token, user_id) VALUES ($1, $2)`, [refreshToken, user.id]);
    res.json({ status: 'success', data: { accessToken, refreshToken } });
  } catch (error) {
    next(error);
  }
};

const refresh = async (req, res, next) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    return res.status(400).json({ status: 'failed', message: 'Refresh token required' });
  }
  try {
    const stored = await pool.query(`SELECT * FROM authentications WHERE token = $1`, [refreshToken]);
    if (stored.rows.length === 0) {
      return res.status(400).json({ status: 'failed', message: 'Invalid refresh token' });
    }
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_KEY);
    const newAccessToken = jwt.sign(
      { id: decoded.id, email: decoded.email, role: decoded.role },
      process.env.ACCESS_TOKEN_KEY,
      { expiresIn: '3h' }
    );
    res.json({ status: 'success', data: { accessToken: newAccessToken } });
  } catch (error) {
    return res.status(400).json({ status: 'failed', message: 'Invalid refresh token' });
  }
};

const logout = async (req, res, next) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    return res.status(400).json({ status: 'failed', message: 'Refresh token required' });
  }
  try {
    // Cek apakah refresh token ada di database
    const result = await pool.query(`SELECT * FROM authentications WHERE token = $1`, [refreshToken]);
    if (result.rows.length === 0) {
      return res.status(400).json({ status: 'failed', message: 'Invalid refresh token' });
    }
    // Hapus token
    await pool.query(`DELETE FROM authentications WHERE token = $1`, [refreshToken]);
    res.json({ status: 'success', message: 'Logout successful' });
  } catch (error) {
    next(error);
  }
};

module.exports = { login, refresh, logout };