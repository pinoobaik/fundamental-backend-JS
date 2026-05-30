const errorHandler = (err, req, res, next) => {
  console.error(err);
  // Cek apakah error dari Multer
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ status: 'failed', message: 'File size exceeds 5MB limit' });
  }
  if (err.message && err.message.includes('PDF')) {
    return res.status(400).json({ status: 'failed', message: err.message });
  }
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';
  res.status(status).json({ status: 'failed', message });
};

module.exports = errorHandler;